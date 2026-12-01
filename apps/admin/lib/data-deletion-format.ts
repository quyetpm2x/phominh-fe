// Không import runtime file lib khác để node --test nạp trực tiếp được.

export interface PendingDeletionItem {
  id: string;
  userId: string;
  name: string;
  phoneNumber: string;
  requestedAt: string;
  /** Backend tính: 03:00 giờ VN đầu tiên sau 30 ngày (account-deletion.util). */
  deletionAt: string;
  /** Ngày lịch VN tới deletionAt, 0 = hôm nay hoặc đã quá giờ. */
  daysRemaining: number;
}

/** Khớp GRACE_DAYS ở backend (account-deletion.util). */
export const GRACE_DAYS = 30;
export const SOON_DAYS = 3;

const DAY = 86_400_000;
const VN_OFFSET = 7 * 3_600_000;

const vnDay = (time: number) => Math.floor((time + VN_OFFSET) / DAY);
const time = (value: string | Date) => new Date(value).getTime();

export type Urgency = 'overdue' | 'soon' | 'grace';

/** Quá giờ xoá mà vẫn còn trong hàng đợi nghĩa là cron chưa chạy hoặc lỗi. */
export function urgencyOf(item: PendingDeletionItem, now: Date): Urgency {
  if (time(item.deletionAt) <= now.getTime()) return 'overdue';
  return item.daysRemaining <= SOON_DAYS ? 'soon' : 'grace';
}

export function countdownLabel(item: PendingDeletionItem, now: Date): string {
  if (urgencyOf(item, now) === 'overdue') return 'Quá hạn';
  return item.daysRemaining === 0 ? 'Xoá hôm nay' : `Còn ${item.daysRemaining} ngày`;
}

/** Đếm theo ngày lịch VN; quá 30 ngày vẫn hiện số ngày, không đổi sang ngày tháng. */
export function daysAgoLabel(requestedAt: string, now: Date): string {
  const days = Math.max(0, vnDay(now.getTime()) - vnDay(time(requestedAt)));
  if (days === 0) return 'Hôm nay';
  return days === 1 ? 'Hôm qua' : `${days} ngày trước`;
}

export type UrgencyFilter = Urgency | 'all';

export const URGENCY_LABEL: Record<Urgency, string> = {
  overdue: 'Quá hạn',
  soon: 'Sắp xoá',
  grace: 'Đang chờ',
};

export interface DeletionFilters {
  urgency: UrgencyFilter;
  /** Tên (không cần gõ dấu) hoặc SĐT. */
  search: string;
}

export const EMPTY_DELETION_FILTERS: DeletionFilters = { urgency: 'all', search: '' };

/** Server xếp gần giờ tự xoá nhất trước. */
export function dataDeletionsPath(filters: DeletionFilters, page: number): string {
  const params = new URLSearchParams();
  if (filters.urgency !== 'all') params.set('urgency', filters.urgency);
  const search = filters.search.trim();
  if (search) params.set('search', search);
  if (page > 1) params.set('page', String(page));
  const text = params.toString();
  return `/api/admin/data-deletion-requests${text ? `?${text}` : ''}`;
}
