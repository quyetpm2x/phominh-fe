'use client';

import { cn } from '@pho-minh/ui';

import { AppAvatar } from '@/components/app-avatar';
import type { LeaderboardRow } from '@/hooks/useAdminLeaderboard';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import { formatMoney } from '@/lib/leaderboard-format';

const CELL = 'px-5 py-2';
const MEDAL = [
  'bg-[#881144] text-white',
  'bg-[#C24366] text-white',
  'bg-primary-soft-200 text-[#881144]',
];

// Bảng xếp hạng dùng chung cho bảng sống và kỳ đã chốt. Top 3 có huy hiệu hạng; bấm tên mở hồ sơ.
export function LeaderboardTable(props: { rows: LeaderboardRow[]; rewardHeader: string }) {
  const openUser = useAdminUserModal();
  return (
    <div className="overflow-x-auto border-t border-stone-200">
      <table className="w-full min-w-[36rem] text-sm tabular-nums">
        <thead className="bg-stone-25 border-b border-stone-200 text-xs text-stone-600">
          <tr>
            <th scope="col" className="w-20 px-5 py-2.5 text-left font-semibold">
              Hạng
            </th>
            <th scope="col" className="px-5 py-2.5 text-left font-semibold">
              Người dùng
            </th>
            <th scope="col" className="px-5 py-2.5 text-right font-semibold">
              Người tin tưởng tăng ròng
            </th>
            <th scope="col" className="px-5 py-2.5 text-right font-semibold">
              {props.rewardHeader}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {props.rows.map(({ userId, ...row }) => (
            <Row
              key={userId ?? `deleted-${row.rank}`}
              row={row}
              onOpen={userId ? () => openUser(userId) : null}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// onOpen = null: tài khoản đã xoá hẳn — không còn hồ sơ để mở, chỉ hiện tên "Tài khoản đã xoá".
function Row({
  row,
  onOpen,
}: {
  row: Omit<LeaderboardRow, 'userId'>;
  onOpen: (() => void) | null;
}) {
  return (
    <tr className="hover:bg-stone-25 transition-colors">
      <td className={CELL}>
        <span
          className={cn(
            'inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1.5 text-xs font-semibold',
            MEDAL[row.rank - 1] ?? 'text-stone-700',
          )}
        >
          {row.rank}
        </span>
      </td>
      <th scope="row" className={`${CELL} text-left font-normal`}>
        {onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            title={`Mở hồ sơ ${row.name}`}
            className="group flex max-w-72 items-center gap-3 text-left"
          >
            <AppAvatar name={row.name} size={28} />
            <span className="truncate font-medium text-stone-900 underline-offset-4 group-hover:underline">
              {row.name}
            </span>
          </button>
        ) : (
          <span className="flex max-w-72 items-center gap-3 italic text-stone-500">
            <AppAvatar name={row.name} size={28} />
            {row.name}
          </span>
        )}
      </th>
      <td className={`${CELL} text-right font-semibold text-stone-900`}>
        +{row.score.toLocaleString('vi-VN')}
      </td>
      <td className={`${CELL} text-right`}>
        {row.reward ? (
          <span className="font-semibold text-stone-900">{formatMoney(row.reward)}</span>
        ) : (
          <span className="text-stone-600">—</span>
        )}
      </td>
    </tr>
  );
}
