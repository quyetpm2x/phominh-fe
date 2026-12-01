'use client';

import { Pill } from '@/components/pill';
import { UserAvatar } from '@/components/users/user-list-row';
import type { AdminUserLookupResult } from '@/hooks/useAccountLock';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import { formatVnPhone } from '@/lib/user-list-format';

const STATUS = {
  active: { label: 'Đang hoạt động', tone: 'ok' },
  restricted: { label: 'Đang hạn chế', tone: 'warn' },
  banned: { label: 'Đã khoá', tone: 'bad' },
} as const;

// Người tìm thấy: đủ để chắc đúng người (tên, SĐT, biệt danh, ngày tham gia) + tình trạng hiện tại nếu đang bị xử lý.
export function LockUserCard({ user }: { user: AdminUserLookupResult }) {
  const openUser = useAdminUserModal();
  const name = user.realName ?? user.nickname ?? 'Cư dân Phố Mình';
  const status = STATUS[user.accountStatus];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <UserAvatar id={user.id} name={name} className="size-12 text-lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2 className="truncate text-lg font-semibold text-stone-900">{name}</h2>
            <Pill tone={status.tone}>{status.label}</Pill>
          </div>
          <p className="mt-0.5 text-sm text-stone-600">
            <span className="tabular-nums text-stone-900">{formatVnPhone(user.phoneNumber)}</span>
            {user.nickname ? ` · “${user.nickname}”` : ''} · {user.trusters} người tin tưởng · Tham
            gia{' '}
            {new Date(user.createdAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openUser(user.id)}
          className="shrink-0 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-900 hover:border-stone-400"
        >
          Xem hồ sơ
        </button>
      </div>
      {user.accountStatus !== 'active' ? (
        <p
          className={
            user.accountStatus === 'banned'
              ? 'border-admin-red/30 bg-admin-red/5 text-admin-red-text rounded-lg border px-4 py-2.5 text-sm'
              : 'border-admin-amber/40 bg-admin-amber/10 rounded-lg border px-4 py-2.5 text-sm text-stone-900'
          }
        >
          <span className="font-semibold">
            {user.accountStatus === 'banned'
              ? 'Đang bị khoá.'
              : user.restrictedUntil
                ? `Đang hạn chế đến ${new Date(user.restrictedUntil).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}.`
                : 'Đang bị hạn chế.'}
          </span>
          {user.statusReason ? ` Lý do: ${user.statusReason}` : ''}
        </p>
      ) : null}
    </div>
  );
}
