'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { LockActionForm } from '@/components/account-lock/lock-action-form';
import { LockUserCard } from '@/components/account-lock/lock-user-card';
import { LockedUsersList } from '@/components/account-lock/locked-users-list';
import { RestrictionGuide } from '@/components/account-lock/restriction-guide';
import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { useAccountLock } from '@/hooks/useAccountLock';
import { useOnUserChanged } from '@/hooks/useUserAction';
import { FIELD } from '@/lib/field-styles';

// Khoá / hạn chế / mở lại tài khoản — C5 (tai-lieu-chuc-nang.md #95). Tìm đúng 1 người theo SĐT hoặc mã → xem tình
// trạng → chọn mức xử lý + lý do → xác nhận. Bên phải luôn có bảng giải thích các mức để chọn đúng.
export default function UsersC5Page() {
  const { result, error, loading, lookup, refresh } = useAccountLock();
  // Xử lý xong (ở form dưới hay ở modal hồ sơ mở từ đây) đều phát sự kiện "người dùng đổi" → tải lại thẻ đúng 1 lần.
  useOnUserChanged(result?.id ?? '', () => void refresh());
  return (
    <div className="grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <LockSearch loading={loading} onSearch={(query) => void lookup(query)} />
        <AdminError message={error} />
        {result ? (
          <section className="flex flex-col gap-5 rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
            <LockUserCard user={result} />
            <div className="border-t border-stone-100 pt-5">
              <LockActionForm
                key={`${result.id}-${result.accountStatus}`}
                userId={result.id}
                status={result.accountStatus}
              />
            </div>
          </section>
        ) : loading ? (
          <AdminSkeleton rows={2} />
        ) : (
          <p className="text-sm text-stone-600">
            Tìm theo số điện thoại / mã tài khoản, hoặc chọn 1 người trong danh sách bên dưới.
          </p>
        )}
        <LockedUsersList
          selectedId={result?.id ?? null}
          onSelect={(id) => {
            // Đang chọn sẵn người này thì chỉ cuộn lên, không tải lại.
            if (id !== result?.id) void lookup(id);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>
      <RestrictionGuide />
    </div>
  );
}

function LockSearch(props: { loading: boolean; onSearch: (query: string) => void }) {
  const [query, setQuery] = React.useState('');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        props.onSearch(query);
      }}
      className="flex gap-2"
    >
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label="Tìm tài khoản theo SĐT hoặc mã tài khoản"
        placeholder="Số điện thoại (0901 234 567) hoặc mã tài khoản"
        className={cn(FIELD, 'w-auto min-w-0 flex-1')}
      />
      <LoadingButton
        loading={props.loading}
        type="submit"
        disabled={props.loading || !query.trim()}
        className="bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        Tìm
      </LoadingButton>
    </form>
  );
}
