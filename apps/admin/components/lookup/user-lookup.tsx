'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { LookupEmpty, LookupLayout } from '@/components/lookup/lookup-layout';
import { Pill } from '@/components/pill';
import { UserAvatar } from '@/components/users/user-list-row';
import { useAdminResource } from '@/hooks/useAdminResource';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import type { AdminUserListItem } from '@/hooks/useAdminUsers';
import { FIELD } from '@/lib/field-styles';
import { formatVnPhone } from '@/lib/user-list-format';
import { DEFAULT_USER_FILTER, userListPath } from '@/lib/user-list-query';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHOWN = 20;

// Tra người dùng: gõ xong bấm "Tìm" (hoặc Enter) mới gọi API. Nhập đúng mã tài khoản → mở hồ sơ luôn; SĐT / tên → danh
// sách khớp (tối đa 20), bấm để mở hồ sơ. Mở hồ sơ đã được backend ghi log truy cập nên ở đây không hỏi lý do.
export function UserLookup({ header }: { header: React.ReactNode }) {
  const openUser = useAdminUserModal();
  const [text, setText] = React.useState('');
  const [query, setQuery] = React.useState('');
  const { data, error, loading } = useAdminResource<{ items: AdminUserListItem[]; total: number }>(
    query ? userListPath({ ...DEFAULT_USER_FILTER, query }, 1) : null,
  );
  const submit = () => {
    const value = text.trim();
    if (!value) return;
    if (UUID.test(value)) openUser(value);
    else setQuery(value);
  };
  return (
    <LookupLayout
      header={header}
      form={
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <UserSearchForm text={text} onText={setText} loading={loading} onSubmit={submit} />
        </div>
      }
      result={
        <div className="flex flex-col gap-4">
          <AdminError message={error} />
          {query && data ? (
            <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
              <Suggestions
                items={data.items.slice(0, SHOWN)}
                total={data.total}
                query={query}
                onOpen={openUser}
              />
            </div>
          ) : loading ? (
            <AdminSkeleton rows={4} />
          ) : (
            <LookupEmpty>
              Dán mã tài khoản để mở hồ sơ ngay, hoặc nhập SĐT / tên rồi bấm Tìm — danh sách khớp
              hiện ở đây.
            </LookupEmpty>
          )}
        </div>
      }
    />
  );
}

function Suggestions(props: {
  items: AdminUserListItem[];
  total: number;
  query: string;
  onOpen: (id: string) => void;
}) {
  if (props.items.length === 0)
    return (
      <p className="text-sm text-stone-600">
        Không tìm thấy ai khớp “{props.query}”. Thử SĐT đầy đủ hoặc một phần tên.
      </p>
    );
  return (
    <>
      <ul className="-mx-2 flex flex-col">
        {props.items.map((user) => (
          <li key={user.id}>
            <button
              type="button"
              onClick={() => props.onOpen(user.id)}
              className="hover:bg-stone-25 flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left"
            >
              <UserAvatar id={user.id} name={user.name} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-stone-900">{user.name}</span>
                <span className="block truncate text-xs text-stone-600">
                  {formatVnPhone(user.phoneNumber)}
                  {user.nickname ? ` · “${user.nickname}”` : ''}
                </span>
              </span>
              {user.accountStatus !== 'active' ? (
                <Pill tone={user.accountStatus === 'banned' ? 'bad' : 'warn'}>
                  {user.accountStatus === 'banned' ? 'Đã khoá' : 'Hạn chế'}
                </Pill>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
      {props.total > props.items.length ? (
        <p className="text-xs text-stone-600">
          Còn {props.total - props.items.length} người khác — gõ cụ thể hơn, hoặc xem đủ ở C1.
        </p>
      ) : null}
    </>
  );
}

function UserSearchForm(props: {
  text: string;
  onText: (value: string) => void;
  loading: boolean;
  onSubmit: () => void;
}) {
  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        props.onSubmit();
      }}
    >
      <input
        type="search"
        value={props.text}
        autoFocus
        onChange={(event) => props.onText(event.target.value)}
        aria-label="Tìm người dùng theo SĐT, tên hoặc mã tài khoản"
        placeholder="SĐT, tên thật, biệt danh hoặc mã tài khoản"
        className={cn(FIELD, 'min-w-0 flex-1')}
      />
      <LoadingButton
        type="submit"
        loading={props.loading}
        disabled={!props.text.trim()}
        className="bg-primary hover:bg-admin-wine-dark shrink-0 rounded-lg px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        Tìm
      </LoadingButton>
    </form>
  );
}
