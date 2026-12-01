'use client';

import * as React from 'react';

import { FilterChips } from '@/components/filter-chips';
import { LegalDiffView } from '@/components/legal/legal-diff-view';
import { LegalDraftEditor } from '@/components/legal/legal-draft-editor';
import { LegalVersionHeader } from '@/components/legal/legal-version-header';
import type { LegalDocumentItem, LegalDraftInput } from '@/hooks/useLegalDocuments';
import { isDraftDirty } from '@/lib/legal-doc-format';

type Tab = 'content' | 'diff';

const isEditableDoc = (doc: LegalDocumentItem | null) =>
  !doc || doc.status === 'draft' || doc.status === 'scheduled';

// Cột phải F1. 3 trường hợp:
// - doc = null: soạn bản nháp MỚI (mặc định chép từ bản đang áp dụng để sửa tiếp).
// - doc chưa phát hành (nháp / hẹn giờ): sửa được, lưu, phát hành ngay / hẹn giờ, xoá.
// - doc đã phát hành: chỉ xem; muốn đổi thì "Tạo bản nháp mới từ bản này".
// Tab "So sánh" đối chiếu với `compareWith` (bản đang áp dụng, hoặc bản trước nó nếu đang xem chính bản áp dụng).
export function LegalVersionDetail(props: {
  doc: LegalDocumentItem | null;
  base: LegalDraftInput;
  compareWith: LegalDocumentItem | null;
  pending: string | null;
  onDirtyChange: (dirty: boolean) => void;
  onSave: (input: LegalDraftInput) => Promise<boolean>;
  onDiscardNew: () => void;
  onDuplicate: (doc: LegalDocumentItem) => void;
  footer?: React.ReactNode;
}) {
  const { doc, onDirtyChange } = props;
  const editable = isEditableDoc(doc);
  const [draft, setDraft] = React.useState(props.base);
  const dirty = editable && (!doc || isDraftDirty(draft, props.base));
  React.useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);
  const save = async () => {
    // Server cắt khoảng trắng 2 đầu phiên bản / tóm tắt — đồng bộ lại để không còn báo "chưa lưu".
    if (await props.onSave(draft))
      setDraft({ ...draft, version: draft.version.trim(), changeNote: draft.changeNote.trim() });
  };
  const saving =
    props.pending === 'create' || (doc !== null && props.pending === `update:${doc.id}`);
  return (
    <article className="flex flex-col gap-5 rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <LegalVersionHeader
        doc={doc}
        dirty={dirty}
        saving={saving}
        canSave={draft.version.trim() !== '' && draft.content.trim() !== ''}
        onSave={() => void save()}
        onCancel={() => (doc ? setDraft(props.base) : props.onDiscardNew())}
        onDuplicate={doc && !editable ? () => props.onDuplicate(doc) : undefined}
      />
      <DetailBody
        doc={doc}
        editable={editable}
        draft={editable ? draft : props.base}
        onDraftChange={setDraft}
        compareWith={props.compareWith}
      />
      {props.footer}
    </article>
  );
}

function DetailBody(props: {
  doc: LegalDocumentItem | null;
  editable: boolean;
  draft: LegalDraftInput;
  onDraftChange: (next: LegalDraftInput) => void;
  compareWith: LegalDocumentItem | null;
}) {
  const { compareWith, draft } = props;
  const [tab, setTab] = React.useState<Tab>('content');
  const showDiff = tab === 'diff' && compareWith;
  return (
    <>
      {compareWith ? (
        <FilterChips
          label="Chế độ xem"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'content', label: props.editable ? 'Soạn nội dung' : 'Nội dung' },
            { value: 'diff', label: `So với bản ${compareWith.version}` },
          ]}
        />
      ) : null}
      {showDiff ? (
        <LegalDiffView
          before={compareWith.content}
          after={draft.content}
          beforeLabel={`bản ${compareWith.version} (${compareWith.status === 'current' ? 'đang áp dụng' : 'trước đó'})`}
          afterLabel={props.doc ? `bản ${draft.version || props.doc.version}` : 'bản nháp mới'}
        />
      ) : props.editable ? (
        <LegalDraftEditor value={draft} onChange={props.onDraftChange} />
      ) : (
        <div className="bg-stone-25 max-h-[36rem] overflow-auto whitespace-pre-wrap break-words rounded-lg border border-stone-200 p-4 text-sm leading-relaxed text-stone-900">
          {draft.content}
        </div>
      )}
    </>
  );
}
