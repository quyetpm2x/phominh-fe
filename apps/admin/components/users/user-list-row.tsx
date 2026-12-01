'use client';

import { cn } from '@pho-minh/ui';

import { Pill } from '@/components/pill';
import { UserActionsMenu } from '@/components/users/user-actions-menu';
import type { AdminUserListItem } from '@/hooks/useAdminUsers';
import { avatarInitial, avatarTone, formatVnPhone } from '@/lib/user-list-format';

// Cột: người dùng (ảnh + tên + biệt danh/huy hiệu) · SĐT · bài đăng · người tin tưởng · tham gia · trạng thái · nút ⋯.
// Cột tên rộng nhất nhưng chia tỉ lệ (2.2fr) thay vì ôm hết chỗ trống — màn rộng không đẩy các cột số dạt hẳn sang
// phải; cột còn lại co giãn theo tỉ lệ, có mức tối thiểu đủ cho tiêu đề 1 dòng ("Người tin tưởng") và số / ngày dài nhất.
export const USER_ROW_GRID =
  'grid grid-cols-[minmax(14rem,2.2fr)_minmax(8.5rem,1fr)_minmax(4.5rem,0.6fr)_minmax(7.5rem,0.8fr)_minmax(6.5rem,0.8fr)_minmax(6.5rem,0.8fr)_2rem] items-center gap-x-6';

const AVATAR_TONES = [
  'bg-primary-soft-100 text-admin-wine',
  'bg-admin-wine-blush text-admin-wine-dark',
  'bg-stone-100 text-stone-700',
  'bg-[#E6ECF6] text-[#243A66]',
];

const STATUS = {
  restricted: { label: 'Hạn chế', tone: 'warn' },
  banned: { label: 'Đã khoá', tone: 'bad' },
} as const;

export function UserAvatar({
  id,
  name,
  className,
}: {
  id: string;
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-9 flex-none place-items-center rounded-full text-sm font-semibold',
        AVATAR_TONES[avatarTone(id, AVATAR_TONES.length)],
        className,
      )}
    >
      {avatarInitial(name)}
    </span>
  );
}

// Trạng thái "Hoạt động" là mặc định nên chỉ hiện chữ nhạt; hạn chế / khoá mới dùng nhãn màu để nổi lên khi quét.
function StatusCell({ status }: { status: AdminUserListItem['accountStatus'] }) {
  if (status === 'active') return <span className="text-sm text-stone-600">Hoạt động</span>;
  return <Pill tone={STATUS[status].tone}>{STATUS[status].label}</Pill>;
}

export function UserListRow({ user, onSelect }: { user: AdminUserListItem; onSelect: () => void }) {
  return (
    <li className="relative">
      <button
        type="button"
        onClick={onSelect}
        className={cn(
          USER_ROW_GRID,
          'hover:bg-stone-25 focus-visible:bg-stone-25 w-full px-5 py-3 text-left text-sm transition-colors',
          user.accountStatus === 'banned' && 'bg-admin-red/[0.03]',
        )}
      >
        <span className="flex min-w-0 items-center gap-3">
          <UserAvatar id={user.id} name={user.name} />
          <span className="min-w-0">
            <span className="block truncate font-medium text-stone-900">{user.name}</span>
            <span className="block truncate text-xs text-stone-600">
              {user.nickname ? `“${user.nickname}” · ` : ''}
              {user.trustBadgeLabel}
            </span>
          </span>
        </span>
        <span className="tabular-nums text-stone-700">{formatVnPhone(user.phoneNumber)}</span>
        <span className="text-right tabular-nums text-stone-700">
          {user.postCount.toLocaleString('vi-VN')}
        </span>
        <span
          className={cn(
            'text-right tabular-nums',
            user.trusters > 0 ? 'font-semibold text-stone-900' : 'text-stone-600',
          )}
        >
          {user.trusters.toLocaleString('vi-VN')}
        </span>
        <span className="tabular-nums text-stone-700">
          {new Date(user.createdAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
        </span>
        <StatusCell status={user.accountStatus} />
        <span />
      </button>
      {/* Nút ⋯ nằm ngoài nút dòng (không lồng button), đặt đè lên cột cuối. */}
      <div className="absolute inset-y-0 right-4 flex items-center">
        <UserActionsMenu compact user={user} />
      </div>
    </li>
  );
}
