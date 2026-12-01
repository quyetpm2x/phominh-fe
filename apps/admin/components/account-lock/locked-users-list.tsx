'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { LockedUsersToolbar } from './locked-users-toolbar';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { PaginationControls } from '@/components/pagination-controls';
import { Pill } from '@/components/pill';
import { UserAvatar } from '@/components/users/user-list-row';
import { useLockedUsers, type LockedUserItem } from '@/hooks/useLockedUsers';
import { useClampPage } from '@/hooks/useUrlPage';
import { isLockedNarrowed, type LockedFilters } from '@/lib/locked-users-query';
import { SEARCH_TOO_SHORT_TEXT, searchTooShort } from '@/lib/search-hint';
import { formatVnPhone } from '@/lib/user-list-format';

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  });

// Danh sách tài khoản đang bị xử lý: tab hạn chế / khoá + tìm tên / SĐT + lọc thời hạn, mỗi dòng nêu hạn, lý do, ai xử
// lý lúc nào. Bấm 1 dòng để chọn người đó vào khung xử lý phía trên (đổi hạn, khoá hẳn, mở lại).
export function LockedUsersList({
  selectedId,
  onSelect,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const locked = useLockedUsers();
  const counts = useLastCounts(locked.users !== null ? locked.counts : null);
  const totalPages = Math.max(1, Math.ceil(locked.total / locked.pageSize));
  useClampPage(locked.page, totalPages, locked.users !== null, locked.setPage);
  return (
    <section aria-labelledby="locked-title" className="flex flex-col gap-3">
      <h2 id="locked-title" className="text-base font-semibold text-stone-900">
        Đang bị xử lý
      </h2>
      <LockedUsersToolbar
        filters={locked.filters}
        counts={counts}
        total={locked.users !== null ? locked.total : null}
        loading={locked.users === null && !locked.error}
        onChange={locked.setFilters}
      />
      <AdminError message={locked.error} />
      <LockedBody
        users={locked.users}
        error={locked.error}
        filters={locked.filters}
        selectedId={selectedId}
        onSelect={onSelect}
      />
      {locked.total > locked.pageSize ? (
        <PaginationControls
          page={locked.page}
          totalPages={totalPages}
          total={locked.total}
          unit="tài khoản"
          loading={locked.users === null}
          onChange={locked.setPage}
        />
      ) : null}
    </section>
  );
}

/**
 * Số cạnh từng tab: giữ số của lần tải trước khi đang tải trang / bộ lọc mới (hook trả 0 khi chưa có dữ liệu — không hiện 0
 * giả); lần tải đầu chưa có số nào thì null.
 */
function useLastCounts<T>(counts: T | null): T | null {
  const [last, setLast] = React.useState<T | null>(counts);
  if (counts !== null && counts !== last) setLast(counts);
  return counts ?? last;
}

function LockedBody(props: {
  users: LockedUserItem[] | null;
  error: string | null;
  filters: LockedFilters;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  if (props.users === null) return props.error ? null : <AdminSkeleton rows={3} />;
  if (props.users.length === 0) return <EmptyLocked filters={props.filters} />;
  return (
    <ul className="divide-y divide-stone-100 overflow-hidden rounded-xl border border-stone-200 bg-white">
      {props.users.map((user) => (
        <LockedRow
          key={user.id}
          user={user}
          selected={user.id === props.selectedId}
          onSelect={() => props.onSelect(user.id)}
        />
      ))}
    </ul>
  );
}

function LockedRow({
  user,
  selected,
  onSelect,
}: {
  user: LockedUserItem;
  selected: boolean;
  onSelect: () => void;
}) {
  const banned = user.status === 'banned';
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? 'true' : undefined}
        className={cn(
          'hover:bg-stone-25 flex w-full items-start gap-3 px-4 py-3 text-left transition-colors',
          selected && 'bg-primary-soft-100/50',
        )}
      >
        <UserAvatar id={user.id} name={user.name} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate font-medium text-stone-900">{user.name}</span>
            <span className="text-sm tabular-nums text-stone-600">
              {formatVnPhone(user.phoneNumber)}
            </span>
            <Pill tone={banned ? 'bad' : 'warn'}>
              {banned
                ? 'Đã khoá'
                : user.restrictedUntil
                  ? `Hạn chế đến ${new Date(user.restrictedUntil).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`
                  : 'Hạn chế không thời hạn'}
            </Pill>
          </span>
          {user.reason ? (
            <span className="mt-1 block truncate text-sm text-stone-700">Lý do: {user.reason}</span>
          ) : null}
          {user.changedAt ? (
            <span className="mt-0.5 block text-xs text-stone-600">
              {dateTime(user.changedAt)}
              {user.changedBy ? ` · bởi ${user.changedBy}` : ''}
            </span>
          ) : null}
        </span>
      </button>
    </li>
  );
}

const STATUS_WORD = { all: 'hạn chế hay khoá', restricted: 'hạn chế', banned: 'khoá' } as const;

function emptyText(filters: LockedFilters): string {
  if (searchTooShort(filters.search)) return SEARCH_TOO_SHORT_TEXT;
  return isLockedNarrowed(filters)
    ? 'Không có tài khoản nào khớp bộ lọc. Thử bỏ bớt điều kiện hoặc bấm "Xoá bộ lọc".'
    : `Không có tài khoản nào đang bị ${STATUS_WORD[filters.status]}.`;
}

/** Câu báo trống: không ai đang bị xử lý ≠ có nhưng không khớp ô tìm / thời hạn; chữ tìm quá ngắn thì nhắc gõ thêm. */
function EmptyLocked({ filters }: { filters: LockedFilters }) {
  return (
    <p className="rounded-xl border border-dashed border-stone-300 px-6 py-8 text-center text-sm text-stone-600">
      {emptyText(filters)}
    </p>
  );
}
