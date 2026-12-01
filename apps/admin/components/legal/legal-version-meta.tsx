import type { LegalDocumentItem } from '@/hooks/useLegalDocuments';
import { formatDateTime } from '@/lib/legal-doc-format';

const by = (name: string | null) => (name ? ` · ${name}` : '');

// Lịch sử mốc thời gian của 1 phiên bản: tạo → sửa lần cuối → (hẹn) phát hành → bị thay thế. Trả lời "ai đổi, khi nào".
export function LegalVersionMeta({ doc }: { doc: LegalDocumentItem }) {
  const rows: { label: string; value: string; emphasis?: boolean }[] = [
    { label: 'Tạo', value: formatDateTime(doc.createdAt) + by(doc.createdBy) },
  ];
  // Bản đã phát hành không sửa được, nên "cập nhật" chỉ có ý nghĩa khi khác giờ tạo.
  if (doc.updatedAt !== doc.createdAt)
    rows.push({ label: 'Cập nhật', value: formatDateTime(doc.updatedAt) + by(doc.updatedBy) });
  if (doc.scheduledPublishAt)
    rows.push({
      label: 'Hẹn phát hành',
      value: formatDateTime(doc.scheduledPublishAt),
      emphasis: true,
    });
  if (doc.publishedAt)
    rows.push({ label: 'Phát hành', value: formatDateTime(doc.publishedAt) + by(doc.publishedBy) });
  if (doc.supersededAt)
    rows.push({ label: 'Bị thay thế', value: formatDateTime(doc.supersededAt) });
  return (
    <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
      {rows.map((row) => (
        <div key={row.label} className="contents">
          <dt className="text-stone-600">{row.label}</dt>
          <dd
            className={
              row.emphasis
                ? 'text-admin-amber-text font-semibold tabular-nums'
                : 'tabular-nums text-stone-900'
            }
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
