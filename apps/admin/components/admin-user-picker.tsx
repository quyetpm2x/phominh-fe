'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { useAdminErrorText } from '@/hooks/useAdminResource';
import type { AdminUserListItem } from '@/hooks/useAdminUsers';
import { adminFetch } from '@/lib/adminApi';
import { FIELD } from '@/lib/field-styles';

// Tìm 1 người dùng theo SĐT hoặc tên rồi chọn, dùng chung cho các màn thao tác trên 1 tài khoản. Truyền `selectedIds`
// (chọn nhiều người, vd A6) thì mỗi dòng có ô tick, bấm lại người đã chọn để bỏ chọn qua `onUnpick`.
export function AdminUserPicker({
  onPick,
  selectedIds,
  onUnpick,
}: {
  onPick: (user: AdminUserListItem) => void;
  selectedIds?: ReadonlySet<string>;
  onUnpick?: (user: AdminUserListItem) => void;
}) {
  const { query, setQuery, items, loading, error, search } = useUserSearch();
  return (
    <div className="mb-6 max-w-xl">
      <form onSubmit={(event) => void search(event)} className="flex gap-2">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          type="search"
          placeholder="0901234567 hoặc Nguyễn Văn An"
          aria-label="Tìm người dùng theo SĐT hoặc tên"
          className={cn(FIELD, 'w-auto min-w-0 flex-1')}
        />
        <LoadingButton
          loading={loading}
          type="submit"
          disabled={loading || !query.trim()}
          className="bg-primary rounded-md px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          {loading ? 'Đang tìm…' : 'Tìm'}
        </LoadingButton>
      </form>
      <div className="mt-3">
        <AdminError message={error} />
      </div>
      {loading ? <AdminSkeleton rows={3} compact /> : null}
      <SearchResults
        items={items}
        selectedIds={selectedIds}
        onToggle={(user) => (selectedIds?.has(user.id) ? onUnpick?.(user) : onPick(user))}
      />
    </div>
  );
}

function useUserSearch() {
  const errorText = useAdminErrorText();
  const [query, setQuery] = React.useState('');
  const [items, setItems] = React.useState<AdminUserListItem[] | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  // Từ khoá của kết quả đang hiện: bấm Tìm lại đúng từ đó thì không gọi lại API.
  const [searched, setSearched] = React.useState<string | null>(null);
  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    if (loading || (term === searched && items !== null)) return;
    setLoading(true);
    setItems(null);
    setError(null);
    try {
      const res = await adminFetch<{ items: AdminUserListItem[] }>(
        `/api/admin/users?query=${encodeURIComponent(term)}`,
      );
      setItems(res.items);
      setSearched(term);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  };
  return { query, setQuery, items, loading, error, search };
}

function SearchResults({
  items,
  selectedIds,
  onToggle,
}: {
  items: AdminUserListItem[] | null;
  selectedIds?: ReadonlySet<string>;
  onToggle: (user: AdminUserListItem) => void;
}) {
  return (
    <>
      {items?.length === 0 ? <p className="text-sm text-stone-600">Không tìm thấy ai.</p> : null}
      {items?.map((user) => {
        const checked = selectedIds?.has(user.id) ?? false;
        return (
          <button
            key={user.id}
            type="button"
            onClick={() => onToggle(user)}
            aria-pressed={selectedIds ? checked : undefined}
            className={cn(
              'mb-1 flex w-full items-center gap-3 rounded-md border px-3 py-2 text-left text-sm transition-colors',
              checked
                ? 'border-primary bg-primary-soft-100'
                : 'border-border bg-white hover:bg-stone-50',
            )}
          >
            {selectedIds ? <Tick checked={checked} /> : null}
            <span className="min-w-0 flex-1">
              <span className="font-semibold">{user.name}</span>{' '}
              <span className="text-stone-600">
                · {user.phoneNumber} · {user.trusters} người tin tưởng
              </span>
            </span>
            {checked ? (
              <span className="text-primary flex-none text-xs font-semibold">Đã chọn</span>
            ) : null}
          </button>
        );
      })}
    </>
  );
}

function Tick({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-5 flex-none place-items-center rounded border',
        checked ? 'border-primary bg-primary text-white' : 'border-stone-400 bg-white',
      )}
    >
      {checked ? (
        <svg
          viewBox="0 0 16 16"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      ) : null}
    </span>
  );
}
