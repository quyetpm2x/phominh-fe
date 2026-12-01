'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { PaginationControls } from '@/components/pagination-controls';
import { USER_ROW_GRID, UserListRow } from '@/components/users/user-list-row';
import { UserListToolbar } from '@/components/users/user-list-toolbar';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import { useAdminUsersList, type AdminUserListItem } from '@/hooks/useAdminUsers';
import { useClampPage, useUrlPage } from '@/hooks/useUrlPage';
import { useOnUserChanged } from '@/hooks/useUserAction';
import { SEARCH_TOO_SHORT_TEXT, searchTooShort } from '@/lib/search-hint';
import { countLabel } from '@/lib/total-count';
import { DEFAULT_USER_FILTER, isFiltering, type UserListFilter } from '@/lib/user-list-query';

/** Chữ tìm kiếm đợi ngừng gõ 300ms mới gọi server; lọc / sắp xếp áp ngay. */
function useDebouncedFilter(filter: UserListFilter): UserListFilter {
  const [query, setQuery] = React.useState(filter.query);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setQuery(filter.query), 300);
    return () => window.clearTimeout(timer);
  }, [filter.query]);
  return React.useMemo(() => ({ ...filter, query }), [filter, query]);
}

// Danh sách người dùng (tai-lieu-chuc-nang.md #91): tìm, lọc theo trạng thái / thời gian tham gia / cộng tác viên, sắp
// xếp — đều ở server. Bấm 1 dòng mở modal hồ sơ; nút ⋯ cuối dòng để hạn chế / khoá.
export default function UsersC1Page() {
  const [filter, setFilter] = React.useState<UserListFilter>(DEFAULT_USER_FILTER);
  const [page, setPage] = useUrlPage();
  const list = useAdminUsersList(useDebouncedFilter(filter), page);
  const openUser = useAdminUserModal();
  const totalPages = Math.max(1, Math.ceil(list.total / list.pageSize));
  useOnUserChanged(null, () => void list.reload());
  useClampPage(page, totalPages, list.users !== null && !list.loading, setPage);
  // Đổi bộ lọc / sắp xếp → về trang 1.
  const changeFilter = (next: (old: UserListFilter) => UserListFilter) => {
    setFilter(next);
    if (page !== 1) setPage(1);
  };

  return (
    <div className="flex flex-col gap-4">
      <UserListToolbar
        filter={filter}
        onChange={(patch) => changeFilter((old) => ({ ...old, ...patch }))}
        onReset={() => changeFilter((old) => ({ ...DEFAULT_USER_FILTER, sort: old.sort }))}
        loading={list.loading}
        totalText={list.users === null ? null : countLabel(list.total, list.totalKind)}
        failed={list.error !== null}
      />
      <AdminError message={list.error} />
      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
        <div className="min-w-[62rem]">
          <div
            className={cn(
              USER_ROW_GRID,
              'bg-stone-25 whitespace-nowrap border-b border-stone-200 px-5 py-2.5 text-xs font-medium text-stone-600',
            )}
          >
            <span>Người dùng</span>
            <span>Số điện thoại</span>
            <span className="text-right">Bài đăng</span>
            <span className="text-right">Người tin tưởng</span>
            <span>Tham gia</span>
            <span>Trạng thái</span>
            <span />
          </div>
          {!list.error || list.users !== null ? (
            <UsersListBody users={list.users} filter={filter} onSelect={openUser} />
          ) : null}
        </div>
      </div>
      {list.total > list.pageSize ? (
        <PaginationControls
          page={page}
          totalPages={totalPages}
          total={list.total}
          totalText={countLabel(list.total, list.totalKind)}
          unit="người dùng"
          loading={list.loading}
          onChange={setPage}
        />
      ) : null}
    </div>
  );
}

function emptyText(filter: UserListFilter): string {
  const query = filter.query.trim();
  if (searchTooShort(query)) return SEARCH_TOO_SHORT_TEXT;
  if (query) return `Không có ai khớp “${query}”. Thử số điện thoại đầy đủ hoặc một phần tên.`;
  return isFiltering(filter) ? 'Không có ai khớp bộ lọc.' : 'Chưa có người dùng nào.';
}

function UsersListBody(props: {
  users: AdminUserListItem[] | null;
  filter: UserListFilter;
  onSelect: (id: string) => void;
}) {
  if (props.users === null) return <AdminSkeleton />;
  if (props.users.length === 0) {
    return (
      <p className="px-5 py-10 text-center text-sm text-stone-600">{emptyText(props.filter)}</p>
    );
  }
  return (
    <ul className="divide-y divide-stone-100">
      {props.users.map((user) => (
        <UserListRow key={user.id} user={user} onSelect={() => props.onSelect(user.id)} />
      ))}
    </ul>
  );
}
