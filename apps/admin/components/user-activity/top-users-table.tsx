'use client';

import { AppAvatar } from '@/components/app-avatar';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import type { UserActivityOverview } from '@/hooks/useUserActivityOverview';
import { durationLabel } from '@/lib/user-activity-format';

const HEADERS = ['Tổng thời gian', 'Lượt mở app', 'Số ngày dùng', 'Mỗi lượt'];
const CELL = 'px-5 py-2.5';

// Người dùng nhiều nhất trong kỳ (theo tổng thời gian). Bấm tên mở hồ sơ.
export function TopUsersTable({ users }: { users: UserActivityOverview['topUsers'] }) {
  const openUser = useAdminUserModal();
  if (users.length === 0) {
    return (
      <p className="border-t border-stone-200 px-5 py-6 text-sm text-stone-600">Chưa có ai.</p>
    );
  }
  return (
    <div className="overflow-x-auto border-t border-stone-200">
      <table className="w-full min-w-[40rem] text-sm tabular-nums">
        <thead className="bg-stone-25 border-b border-stone-200 text-xs text-stone-600">
          <tr className="text-right">
            <th scope="col" className="px-5 py-2.5 text-left font-semibold">
              Người dùng
            </th>
            {HEADERS.map((label) => (
              <th key={label} scope="col" className="px-5 py-2.5 font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 text-right text-stone-700">
          {users.map((user, index) => {
            const name = user.name ?? 'Chưa đặt tên';
            return (
              <tr key={user.userId} className="hover:bg-stone-25 transition-colors">
                <th scope="row" className={`${CELL} text-left font-normal`}>
                  <button
                    type="button"
                    onClick={() => openUser(user.userId)}
                    title={`Mở hồ sơ ${name}`}
                    className="group flex max-w-72 items-center gap-3 text-left"
                  >
                    <span className="w-4 text-xs text-stone-600">{index + 1}</span>
                    <AppAvatar name={name} size={28} />
                    <span className="truncate font-medium text-stone-900 underline-offset-4 group-hover:underline">
                      {name}
                    </span>
                  </button>
                </th>
                <td className={`${CELL} font-semibold text-stone-900`}>
                  {durationLabel(user.minutes)}
                </td>
                <td className={CELL}>{user.sessions.toLocaleString('vi-VN')}</td>
                <td className={CELL}>{user.activeDays.toLocaleString('vi-VN')}</td>
                <td className={CELL}>{durationLabel(user.minutes / Math.max(1, user.sessions))}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
