export type LockedFilter = 'all' | 'restricted' | 'banned';

/** `expiring`: hết hạn trong 7 ngày tới; '' = mọi thời hạn. */
export type LockDuration = '' | 'timed' | 'indefinite' | 'expiring';

export interface LockedFilters {
  status: LockedFilter;
  /** Tên, biệt danh (không cần dấu) hoặc SĐT. */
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

/** Người bị khoá không có thời hạn, nên sang tab "Đã khoá" thì bỏ lọc thời hạn. */
export function mergeLockedFilters(
  current: LockedFilters,
  patch: Partial<LockedFilters>,
): LockedFilters {
  const next = { ...current, ...patch };
  return next.status === 'banned' ? { ...next, duration: '' } : next;
}

export function isLockedNarrowed(filters: LockedFilters): boolean {
  return filters.search.trim() !== '' || filters.duration !== '';
}
