'use client';

import { LegalPublishPanel } from '@/components/legal/legal-publish-panel';
import type { LegalDocumentItem } from '@/hooks/useLegalDocuments';

// Chân khối chi tiết của 1 bản nháp đã lưu: phát hành (ngay / hẹn giờ) + xoá nháp. Xác nhận do trang hỏi.
export function LegalDraftFooter(props: {
  doc: LegalDocumentItem;
  dirty: boolean;
  pending: string | null;
  onPublishNow: () => void;
  onSchedule: (iso: string | null) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-stone-200 pt-5">
      <LegalPublishPanel
        doc={props.doc}
        dirty={props.dirty}
        pending={props.pending}
        onPublishNow={props.onPublishNow}
        onSchedule={props.onSchedule}
      />
      <button
        type="button"
        disabled={props.pending !== null}
        onClick={props.onRemove}
        className="text-admin-red-text hover:bg-admin-red-soft self-start rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50"
      >
        Xoá bản nháp này
      </button>
    </div>
  );
}
