'use client';

import { cn } from '@pho-minh/ui';

import { Pill } from '@/components/pill';
import type { LegalDocumentItem } from '@/hooks/useLegalDocuments';
import { formatDateTime, LEGAL_STATUS } from '@/lib/legal-doc-format';

/** Mốc thời gian quan trọng nhất của từng trạng thái — dòng phụ trong danh sách. */
function keyTime(doc: LegalDocumentItem): string {
  if (doc.status === 'scheduled' && doc.scheduledPublishAt)
    return `Sẽ phát hành ${formatDateTime(doc.scheduledPublishAt)}`;
  if (doc.status === 'draft') return `Sửa lần cuối ${formatDateTime(doc.updatedAt)}`;
  if (doc.status === 'current' && doc.publishedAt)
    return `Áp dụng từ ${formatDateTime(doc.publishedAt)}`;
  if (doc.publishedAt && doc.supersededAt)
    return `${formatDateTime(doc.publishedAt)} → ${formatDateTime(doc.supersededAt)}`;
  return doc.publishedAt ? `Phát hành ${formatDateTime(doc.publishedAt)}` : '';
}

// Cột trái F1: mọi phiên bản của 1 loại văn bản như 1 dòng thời gian — việc đang dở (nháp, hẹn giờ) trên cùng, rồi bản
// đang áp dụng, rồi lịch sử. Bấm 1 dòng để xem / sửa ở cột phải.
export function LegalVersionList({
  docs,
  selectedId,
  onSelect,
}: {
  docs: readonly LegalDocumentItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  if (docs.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-stone-300 bg-white/60 p-5 text-sm text-stone-600">
        Chưa có phiên bản nào. Bấm “Bản nháp mới” để soạn bản đầu tiên.
      </p>
    );
  }
  return (
    <ul aria-label="Các phiên bản" className="flex flex-col gap-1.5">
      {docs.map((doc) => {
        const selected = doc.id === selectedId;
        const status = LEGAL_STATUS[doc.status];
        return (
          <li key={doc.id}>
            <button
              type="button"
              aria-current={selected || undefined}
              onClick={() => onSelect(doc.id)}
              className={cn(
                'w-full rounded-xl border px-3.5 py-3 text-left',
                selected
                  ? 'border-primary ring-primary-soft-200 bg-white ring-2'
                  : 'border-stone-200 bg-white/70 hover:border-stone-400 hover:bg-white',
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold tabular-nums text-stone-900">
                  {doc.version}
                </span>
                <Pill tone={status.tone}>{status.label}</Pill>
              </span>
              <span className="mt-1 block text-xs tabular-nums text-stone-600">{keyTime(doc)}</span>
              {doc.changeNote ? (
                <span className="mt-1 block truncate text-xs text-stone-700">{doc.changeNote}</span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
