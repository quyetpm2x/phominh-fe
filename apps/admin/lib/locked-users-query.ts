// Bộ lọc danh sách tài khoản đang bị xử lý (C5) → đường dẫn API. Lọc + phân trang chạy ở server
// (backend src/modules/users/admin-locked-users.service.ts). Hàm thuần — test chạy thẳng bằng node --test.

export type LockedFilter = 'all' | 'restricted' | 'banned';

/** Thời hạn hạn chế: có hạn / không thời hạn / hết hạn trong 7 ngày tới. '' = mọi thời hạn. */
export type LockDuration = '' | 'timed' | 'indefinite' | 'expiring';

export interface LockedFilters {
  status: LockedFilter;
  /** Tên / biệt danh (không cần gõ dấu) hoặc SĐT. */
  search: string;
  duration: LockDuration;
}

export const EMPTY_LOCKED_FILTERS: LockedFilters = { status: 'all', search: '', duration: '' };

export const LOCK_DURATION_OPTIONS: { value: LockDuration; label: string }[] = [
  { value: '', label: 'Mọi thời hạn' },
  { value: 'timed', label: 'Hạn chế có thời hạn' },
  { value: 'indefinite', label: 'Hạn chế không thời hạn' },
  { value: 'expiring', label: 'Hết hạn trong 7 ngày' },
];

/** 1 trang danh sách theo bộ lọc (bỏ tham số rỗng; trang 1 không ghi). */
export function lockedUsersPath(filters: LockedFilters, page: number): string {
  const params = new URLSearchParams();
  if (filters.status !== 'all') params.set('status', filters.status);
  const search = filters.search.trim();
  if (search) params.set('search', search);
  if (filters.duration) params.set('duration', filters.duration);
  if (page > 1) params.set('page', String(page));
  const text = params.toString();
  return `/api/admin/locked-users${text ? `?${text}` : ''}`;
}

/**
 * Gộp thay đổi bộ lọc. Người bị khoá không có thời hạn nên sang tab "Đã khoá" thì bỏ lọc thời hạn (ô chọn cũng ẩn ở tab
 * này).
 */
export function mergeLockedFilters(
  current: LockedFilters,
  patch: Partial<LockedFilters>,
): LockedFilters {
  const next = { ...current, ...patch };
  return next.status === 'banned' ? { ...next, duration: '' } : next;
}

/** Đang thu hẹp ngoài tab (hiện "Xoá bộ lọc", đổi câu báo trống). */
export function isLockedNarrowed(filters: LockedFilters): boolean {
  return filters.search.trim() !== '' || filters.duration !== '';
}
