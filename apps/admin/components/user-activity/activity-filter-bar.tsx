'use client';

import * as React from 'react';

import { SkeletonBlock } from '@/components/admin-loading';
import { AdminSelect } from '@/components/admin-select';
import type { useActivityFilters } from '@/hooks/useActivityFilters';
import { useAdminResource } from '@/hooks/useAdminResource';
import type { AdminUserListItem } from '@/hooks/useAdminUsers';
import { FIELD } from '@/lib/field-styles';
import { formatVnPhone } from '@/lib/user-list-format';
import { DEFAULT_USER_FILTER, userListPath } from '@/lib/user-list-query';

type Filters = ReturnType<typeof useActivityFilters>;

const PLATFORM_OPTIONS = [
  { value: '', label: 'Mọi thiết bị' },
  { value: 'ios', label: 'iPhone (iOS)' },
  { value: 'android', label: 'Android' },
];
const COHORT_OPTIONS = [
  { value: '', label: 'Mọi người dùng' },
  { value: 'new', label: 'Người mới (đăng ký trong kỳ)' },
  { value: 'returning', label: 'Người cũ (đăng ký trước kỳ)' },
];

// Bộ lọc thêm của G9 (cạnh kỳ + khu): thiết bị, người mới / cũ, và tìm 1 người cụ thể để xem riêng hoạt động của họ.
export function ActivityFilterBar({ filters }: { filters: Filters }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <AdminSelect
        size="sm"
        ariaLabel="Thiết bị"
        className="min-w-36"
        value={filters.platform}
        onChange={(platform) => filters.set({ platform })}
        options={PLATFORM_OPTIONS}
      />
      <AdminSelect
        size="sm"
        ariaLabel="Nhóm người dùng"
        className="min-w-44"
        value={filters.cohort}
        onChange={(cohort) => filters.set({ cohort })}
        options={COHORT_OPTIONS}
      />
      {filters.userId ? (
        <span className="border-primary bg-primary-soft-100 text-primary inline-flex items-center gap-1 rounded-full border py-1 pl-3 pr-1 text-xs font-semibold">
          Chỉ xem: {filters.userName || 'người dùng đã chọn'}
          <button
            type="button"
            aria-label="Bỏ lọc theo người dùng"
            onClick={() => filters.set({ user: '', userName: '' })}
            className="hover:bg-primary/10 grid size-5 place-items-center rounded-full"
          >
            ×
          </button>
        </span>
      ) : (
        <UserSearch onPick={(user) => filters.set({ user: user.id, userName: user.name })} />
      )}
    </div>
  );
}

/** Ô tìm 1 người (SĐT / tên, không dấu) — gợi ý tối đa 6 người, chọn thì mọi biểu đồ chỉ còn hoạt động của người đó. */
function UserSearch({ onPick }: { onPick: (user: AdminUserListItem) => void }) {
  const [text, setText] = React.useState('');
  const [query, setQuery] = React.useState('');
  React.useEffect(() => {
    const timer = window.setTimeout(() => setQuery(text.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [text]);
  const { data, loading } = useAdminResource<{ items: AdminUserListItem[] }>(
    query.length >= 2 ? userListPath({ ...DEFAULT_USER_FILTER, query }, 1) : null,
  );
  const results = query.length >= 2 ? (data?.items ?? []).slice(0, 6) : [];
  return (
    <div className="relative">
      <input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setText('');
            setQuery('');
          }
        }}
        placeholder="Xem riêng 1 người: SĐT hoặc tên…"
        aria-label="Tìm 1 người dùng để xem riêng"
        className={`${FIELD} h-9 w-64 py-1.5 text-sm`}
      />
      {query.length >= 2 ? (
        <ul className="absolute left-0 top-full z-20 mt-1 w-80 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 shadow-lg">
          {loading && !results.length ? <SearchSkeleton /> : null}
          {!loading && !results.length ? (
            <li className="px-3 py-2 text-xs text-stone-600">Không tìm thấy ai.</li>
          ) : null}
          {results.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                onClick={() => {
                  onPick(user);
                  setText('');
                  setQuery('');
                }}
                className="flex w-full items-baseline justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-stone-50"
              >
                <span className="truncate font-medium text-stone-900">{user.name}</span>
                <span className="text-xs tabular-nums text-stone-600">
                  {formatVnPhone(user.phoneNumber)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Khung xương 2 dòng gợi ý (tên · SĐT) trong lúc chờ kết quả tìm. */
function SearchSkeleton() {
  return (
    <li role="status" aria-label="Đang tìm" className="flex flex-col">
      {[0, 1].map((row) => (
        <span key={row} className="flex items-center justify-between gap-3 px-3 py-2.5">
          <SkeletonBlock label="" className="h-3.5 w-32" />
          <SkeletonBlock label="" className="h-3 w-20" />
        </span>
      ))}
    </li>
  );
}
