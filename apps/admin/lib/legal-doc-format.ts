// Hiển thị cho màn F1 (điều khoản & chính sách): nhãn trạng thái, thứ tự danh sách, giờ dạng Việt Nam, ô chọn ngày giờ.
import type { Tone } from './types';

export type LegalStatus = 'draft' | 'scheduled' | 'current' | 'superseded';

export const LEGAL_STATUS: Record<LegalStatus, { label: string; tone: Tone }> = {
  draft: { label: 'Nháp', tone: 'neutral' },
  scheduled: { label: 'Đã hẹn giờ', tone: 'warn' },
  current: { label: 'Đang áp dụng', tone: 'ok' },
  superseded: { label: 'Đã thay thế', tone: 'neutral' },
};

/** Thứ tự danh sách: việc đang dở (nháp, hẹn giờ) lên đầu, rồi bản đang áp dụng, rồi lịch sử. */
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

/** Giờ Việt Nam (UTC+7, không đổi giờ mùa hè) — mọi giờ hẹn hiển thị / nhập theo giờ VN, bất kể máy admin ở đâu. */
const VN_OFFSET_MS = 7 * 3_600_000;

/** Date → giá trị cho <input type="datetime-local"> ("YYYY-MM-DDTHH:mm", GIỜ VIỆT NAM). */
export function toLocalInputValue(date: Date): string {
  return new Date(date.getTime() + VN_OFFSET_MS).toISOString().slice(0, 16);
}

/** Giá trị ô datetime-local (hiểu là giờ Việt Nam) → ISO; rỗng / sai → null. */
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

/**
 * Bản dùng để so sánh trong tab "So sánh": nháp / bản mới / bản cũ → bản đang áp dụng; chính bản đang áp dụng → bản phát
 * hành ngay trước nó. Không có gì để so thì null.
 */
export function compareTarget<T extends Pickable>(doc: T | null, docs: readonly T[]): T | null {
  const current = docs.find((item) => item.status === 'current') ?? null;
  if (!doc || doc.status !== 'current') return current && current.id !== doc?.id ? current : null;
  const previous = docs
    .filter((item) => item.status === 'superseded' && item.publishedAt)
    .sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!));
  return previous[0] ?? null;
}

export interface DraftFields {
  version: string;
  content: string;
  changeNote: string;
}

/**
 * Giá trị khởi đầu của form: xem / sửa 1 bản có sẵn → đúng bản đó; bản nháp mới → chép nội dung từ `source` (bản đang áp
 * dụng hoặc bản cũ admin chọn) và gợi ý phiên bản theo tháng.
 */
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
