// Hàng đợi yêu cầu xoá dữ liệu (F2): mốc tự xoá, mức gấp, đường dẫn API. Lọc mức gấp / tìm / phân trang chạy ở server
// (backend admin-data-deletions.service.ts). Không import runtime file lib khác để test node --test nạp trực tiếp được.

export interface PendingDeletionItem {
  id: string;
  userId: string;
  name: string;
  phoneNumber: string;
  requestedAt: string;
  /** Lúc cron thật sự xoá — backend tính (03:00 VN đầu tiên sau 30 ngày, account-deletion.util). */
  deletionAt: string;
  /** Số ngày lịch VN tới deletionAt (0 = hôm nay hoặc đã quá giờ) — backend tính, khớp với ngày deletionAt. */
  daysRemaining: number;
}

/** Thời gian ân hạn trước khi cron hard-delete (backend account-deletion.util GRACE_DAYS). */
export const GRACE_DAYS = 30;
/** Còn từ bấy nhiêu ngày trở xuống thì coi là sắp xoá. */
export const SOON_DAYS = 3;

const DAY = 86_400_000;
const VN_OFFSET = 7 * 3_600_000;

/** Số thứ tự ngày theo lịch Việt Nam. */
const vnDay = (time: number) => Math.floor((time + VN_OFFSET) / DAY);
const time = (value: string | Date) => new Date(value).getTime();

export type Urgency = 'overdue' | 'soon' | 'grace';

/** Quá giờ xoá mà còn trong hàng đợi → quá hạn (cron chưa chạy/lỗi); còn ≤ 3 ngày → sắp xoá. */
export function urgencyOf(item: PendingDeletionItem, now: Date): Urgency {
  if (time(item.deletionAt) <= now.getTime()) return 'overdue';
  return item.daysRemaining <= SOON_DAYS ? 'soon' : 'grace';
}

/** Chữ trên pill "Còn lại" — cùng mốc với cột ngày tự xoá. */
export function countdownLabel(item: PendingDeletionItem, now: Date): string {
  if (urgencyOf(item, now) === 'overdue') return 'Quá hạn';
  return item.daysRemaining === 0 ? 'Xoá hôm nay' : `Còn ${item.daysRemaining} ngày`;
}

/** "Hôm nay" / "Hôm qua" / "31 ngày trước" — đếm theo ngày lịch VN, không đổi sang ngày tháng khi quá 30 ngày. */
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

/** 1 trang hàng đợi theo bộ lọc (bỏ tham số rỗng; trang 1 không ghi). Server xếp gần giờ tự xoá nhất trước. */
export function dataDeletionsPath(filters: DeletionFilters, page: number): string {
  const params = new URLSearchParams();
  if (filters.urgency !== 'all') params.set('urgency', filters.urgency);
  const search = filters.search.trim();
  if (search) params.set('search', search);
  if (page > 1) params.set('page', String(page));
  const text = params.toString();
  return `/api/admin/data-deletion-requests${text ? `?${text}` : ''}`;
}
