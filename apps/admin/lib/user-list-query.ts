// Bộ lọc + sắp xếp danh sách người dùng (C1) → đường dẫn API. Không import gì để node --test nạp trực tiếp được.

export type UserStatusFilter = 'all' | 'active' | 'restricted' | 'banned';
export type UserJoinedFilter = 'all' | '7d' | '30d';
export type UserSort = 'newest' | 'oldest' | 'trusters' | 'posts';

export interface UserListFilter {
  query: string;
  status: UserStatusFilter;
  collaborator: boolean;
  joined: UserJoinedFilter;
  sort: UserSort;
}

export const DEFAULT_USER_FILTER: UserListFilter = {
  query: '',
  status: 'all',
  collaborator: false,
  joined: 'all',
  sort: 'newest',
};

/** Có đang lọc gì (ngoài sắp xếp) không — để hiện "Xoá bộ lọc" và đổi câu đếm. */
export const isFiltering = (filter: UserListFilter) =>
  filter.query.trim() !== '' ||
  filter.status !== 'all' ||
  filter.collaborator ||
  filter.joined !== 'all';

/** Chỉ gửi tham số khác mặc định — URL gọn, backend tự lấy mặc định. */
export function userListPath(filter: UserListFilter, page: number): string {
  const params = new URLSearchParams({ page: String(page) });
  const query = filter.query.trim();
  if (query) params.set('query', query);
  if (filter.status !== 'all') params.set('status', filter.status);
  if (filter.collaborator) params.set('collaborator', 'true');
  if (filter.joined !== 'all') params.set('joined', filter.joined);
  if (filter.sort !== 'newest') params.set('sort', filter.sort);
  return `/api/admin/users?${params}`;
}
