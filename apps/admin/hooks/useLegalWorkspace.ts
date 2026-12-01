import * as React from 'react';

import { useConfirm } from '@/components/confirm-dialog';
import { useLegalActions } from '@/hooks/useLegalActions';
import {
  useLegalDocuments,
  type LegalDocType,
  type LegalDocumentItem,
  type LegalDraftInput,
} from '@/hooks/useLegalDocuments';
import { defaultSelection, sortLegalDocs } from '@/lib/legal-doc-format';

export { DOC_TYPE_LABEL } from '@/hooks/useLegalActions';

const NEW = 'new';

// Trạng thái màn F1: loại văn bản, bản đang chọn ('new' = đang soạn bản mới), cờ "có thay đổi chưa lưu" (đổi bản / đổi
// loại khi còn thay đổi thì hỏi trước). Thao tác có xác nhận nằm ở useLegalActions.
export function useLegalWorkspace() {
  const [docType, setDocType] = React.useState<LegalDocType>('terms');
  const legal = useLegalDocuments(docType);
  const docs = React.useMemo(() => sortLegalDocs(legal.items ?? []), [legal.items]);
  const [selected, setSelected] = React.useState<string | null>(null);
  const [newSource, setNewSource] = React.useState<LegalDocumentItem | null>(null);
  const [confirm, confirmDialog] = useConfirm();
  const { dirty, setDirty, guard } = useDirtyGuard(confirm);
  const actions = useLegalActions(docType, legal, confirm, () => setDirty(false));

  const doc = selected === NEW ? null : (docs.find((item) => item.id === selected) ?? null);
  // Mới tải / bản đang chọn vừa bị xoá: tự chọn bản mặc định.
  React.useEffect(() => {
    if (legal.items && selected !== NEW && !docs.some((item) => item.id === selected))
      setSelected(defaultSelection(docs));
  }, [legal.items, docs, selected]);

  const save = async (input: LegalDraftInput) => {
    if (doc) return (await legal.update(doc.id, input)) !== null;
    const created = await legal.create(input);
    if (created) {
      setDirty(false);
      setSelected(created.id);
    }
    return created !== null;
  };

  return {
    ...actions,
    docType,
    docs,
    doc,
    isNew: selected === NEW,
    newSource,
    loading: legal.items === null,
    error: legal.error,
    pending: legal.pending,
    confirmDialog,
    dirty,
    setDirty,
    save,
    changeDocType: (next: LegalDocType) =>
      void guard(() => {
        setDocType(next);
        setSelected(null);
      }),
    select: (id: string) => void guard(() => setSelected(id)),
    startNew: (source: LegalDocumentItem | null) =>
      void guard(() => {
        setNewSource(source);
        setSelected(NEW);
      }),
    discardNew: () => {
      setDirty(false);
      setSelected(defaultSelection(docs));
    },
  };
}

/** Cờ "có thay đổi chưa lưu" + `guard(next)`: còn thay đổi thì hỏi bỏ hay không trước khi chạy `next`. */
function useDirtyGuard(confirm: ReturnType<typeof useConfirm>[0]) {
  const [dirty, setDirty] = React.useState(false);
  const guard = async (next: () => void) => {
    const ok =
      !dirty ||
      (await confirm({
        title: 'Bỏ thay đổi chưa lưu?',
        description: 'Nội dung đang soạn sẽ mất.',
        confirmLabel: 'Bỏ thay đổi',
        tone: 'danger',
      }));
    if (!ok) return;
    setDirty(false);
    next();
  };
  return { dirty, setDirty, guard };
}
