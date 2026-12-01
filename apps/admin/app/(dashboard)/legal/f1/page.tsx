'use client';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { FilterChips } from '@/components/filter-chips';
import { LegalDraftFooter } from '@/components/legal/legal-draft-footer';
import { LegalVersionDetail } from '@/components/legal/legal-version-detail';
import { LegalVersionList } from '@/components/legal/legal-version-list';
import type { LegalDocType } from '@/hooks/useLegalDocuments';
import { DOC_TYPE_LABEL, useLegalWorkspace } from '@/hooks/useLegalWorkspace';
import { compareTarget, draftBase } from '@/lib/legal-doc-format';

const DOC_TYPE_TABS = (Object.keys(DOC_TYPE_LABEL) as LegalDocType[]).map((value) => ({
  value,
  label: DOC_TYPE_LABEL[value],
}));

type Workspace = ReturnType<typeof useLegalWorkspace>;

// Điều khoản & chính sách (tai-lieu-chuc-nang.md #103): cột trái là dòng thời gian các phiên bản, cột phải xem / sửa bản
// đang chọn. Nháp sửa thoải mái, phát hành ngay hoặc hẹn giờ; bản đã phát hành bị khoá. Phát hành ở đây ảnh hưởng THẬT
// tới luồng bắt buộc đồng ý điều khoản lúc onboarding mobile (mục 67), xem AccountLifecycleService.
export default function LegalF1Page() {
  const ws = useLegalWorkspace();
  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          label="Loại văn bản"
          value={ws.docType}
          options={DOC_TYPE_TABS}
          onChange={ws.changeDocType}
        />
        <button
          type="button"
          onClick={() => ws.startNew(null)}
          className="bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2.5 text-sm font-semibold text-white"
        >
          + Bản nháp mới
        </button>
      </div>
      <AdminError message={ws.error} />
      {ws.loading ? (
        ws.error ? null : (
          <AdminSkeleton />
        )
      ) : (
        <div className="grid gap-5 lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-start">
          <LegalVersionList
            docs={ws.docs}
            selectedId={ws.isNew ? null : (ws.doc?.id ?? null)}
            onSelect={ws.select}
          />
          {ws.doc || ws.isNew ? <DetailPane ws={ws} /> : null}
        </div>
      )}
      {ws.confirmDialog}
    </div>
  );
}

function DetailPane({ ws }: { ws: Workspace }) {
  const { doc } = ws;
  const current = ws.docs.find((item) => item.status === 'current') ?? null;
  const base = draftBase(
    doc,
    ws.newSource ?? current,
    ws.docs.map((item) => item.version),
    new Date(),
  );
  const editable = doc !== null && (doc.status === 'draft' || doc.status === 'scheduled');
  return (
    <LegalVersionDetail
      key={doc?.id ?? `new-${ws.newSource?.id ?? 'current'}`}
      doc={doc}
      base={base}
      compareWith={compareTarget(doc, ws.docs)}
      pending={ws.pending}
      onDirtyChange={ws.setDirty}
      onSave={ws.save}
      onDiscardNew={ws.discardNew}
      onDuplicate={(item) => ws.startNew(item)}
      footer={
        editable ? (
          <LegalDraftFooter
            doc={doc}
            dirty={ws.dirty}
            pending={ws.pending}
            onPublishNow={() => void ws.publishNow(doc)}
            onSchedule={(iso) => void ws.schedule(doc, iso)}
            onRemove={() => void ws.remove(doc)}
          />
        ) : null
      }
    />
  );
}
