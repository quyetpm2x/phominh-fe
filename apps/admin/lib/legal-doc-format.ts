import type { Tone } from './types';

export type LegalStatus = 'draft' | 'scheduled' | 'current' | 'superseded';

export const LEGAL_STATUS: Record<LegalStatus, { label: string; tone: Tone }> = {
  draft: { label: 'Nháp', tone: 'neutral' },
  scheduled: { label: 'Đã hẹn giờ', tone: 'warn' },
  current: { label: 'Đang áp dụng', tone: 'ok' },
  superseded: { label: 'Đã thay thế', tone: 'neutral' },
};

/** Việc đang dở (nháp, hẹn giờ) lên đầu, rồi bản đang áp dụng, rồi lịch sử. */
const STATUS_ORDER: Record<LegalStatus, number> = {
  draft: 0,
  scheduled: 1,
  current: 2,
  superseded: 3,
};

interface Sortable {
  status: LegalStatus;
  updatedAt: string;
  publishedAt: string | null;
}

export function sortLegalDocs<T extends Sortable>(docs: readonly T[]): T[] {
  return [...docs].sort((a, b) => {
    const byStatus = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (byStatus !== 0) return byStatus;
    // Cùng nhóm: mới nhất trước (bản lịch sử theo giờ phát hành, bản nháp theo giờ sửa).
    return (b.publishedAt ?? b.updatedAt).localeCompare(a.publishedAt ?? a.updatedAt);
  });
}

/** "09:30, 28/11/2026" theo giờ máy. */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  const time = date.toLocaleTimeString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${time}, ${date.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`;
}

/** Giờ hẹn luôn hiển thị và nhập theo giờ VN (UTC+7), bất kể máy admin ở đâu. */
const VN_OFFSET_MS = 7 * 3_600_000;

/** Giá trị cho <input type="datetime-local">, theo giờ VN. */
export function toLocalInputValue(date: Date): string {
  return new Date(date.getTime() + VN_OFFSET_MS).toISOString().slice(0, 16);
}

/** Ô datetime-local hiểu là giờ VN; rỗng hoặc sai thì null. */
export function fromLocalInputValue(value: string): string | null {
  if (!value) return null;
  const date = new Date(`${value}:00+07:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Gợi ý phiên bản mới dạng "YYYY-MM"; trùng thì thêm hậu tố ".2", ".3"… */
export function suggestVersion(now: Date, existing: readonly string[]): string {
  const base = new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 7);
  if (!existing.includes(base)) return base;
  let n = 2;
  while (existing.includes(`${base}.${n}`)) n++;
  return `${base}.${n}`;
}

interface Pickable {
  id: string;
  status: LegalStatus;
  publishedAt: string | null;
}

/** Mở trang: chọn bản đang áp dụng; chưa có thì bản đầu danh sách. */
export function defaultSelection(docs: readonly Pickable[]): string | null {
  return (docs.find((doc) => doc.status === 'current') ?? docs[0])?.id ?? null;
}

/** Nháp, bản mới, bản cũ so với bản đang áp dụng; chính bản đang áp dụng so với bản phát hành ngay trước. */
export function compareTarget<T extends Pickable>(doc: T | null, docs: readonly T[]): T | null {
  const current = docs.find((item) => item.status === 'current') ?? null;
  if (!doc || doc.status !== 'current') return current && current.id !== doc?.id ? current : null;
  const previous = docs
    .filter((item) => item.status === 'superseded' && item.publishedAt)
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));
  return previous[0] ?? null;
}

export interface DraftFields {
  version: string;
  content: string;
  changeNote: string;
}

/** Bản nháp mới chép nội dung từ `source` và gợi ý phiên bản theo tháng. */
export function draftBase(
  doc: { version: string; content: string; changeNote: string | null } | null,
  source: { content: string } | null,
  versions: readonly string[],
  now: Date,
): DraftFields {
  if (doc) return { version: doc.version, content: doc.content, changeNote: doc.changeNote ?? '' };
  return { version: suggestVersion(now, versions), content: source?.content ?? '', changeNote: '' };
}

export function isDraftDirty(draft: DraftFields, base: DraftFields): boolean {
  return (
    draft.version !== base.version ||
    draft.content !== base.content ||
    draft.changeNote !== base.changeNote
  );
}
