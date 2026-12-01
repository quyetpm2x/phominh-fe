'use client';

import { BoardFacts } from './board-facts';
import { FilteredLeaderboard } from './filtered-leaderboard';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { useLiveLeaderboard } from '@/hooks/useAdminLeaderboard';
import {
  closesInLabel,
  leaderboardQuery,
  periodLabel,
  vnDate,
  type LeaderboardFilter,
} from '@/lib/leaderboard-format';

// Bảng SỐNG tháng đang chạy — đúng bảng app hiện ở tab "Tháng này" (cùng phép xếp hạng, trễ tối đa 1 phút).
export function LiveBoard(props: {
  filter: LeaderboardFilter;
  page: number;
  onPage: (page: number) => void;
}) {
  const { data, error, stale } = useLiveLeaderboard(leaderboardQuery(props.filter, props.page));
  if (error && !data) return <AdminError message={error} className="m-5" />;
  if (!data) return <AdminSkeleton />;
  return (
    <>
      <BoardFacts
        items={[
          {
            label: 'Kỳ đang chạy',
            value: periodLabel(data.period),
            hint: `${closesInLabel(data.closesAt)} · chốt từ 12:00 ngày ${vnDate(data.closesAt)}`,
          },
          {
            label: 'Người có điểm',
            value: data.rankedCount.toLocaleString('vi-VN'),
            hint: 'App hiện Top 50; ở đây xem được tất cả, 50 người / trang',
          },
          {
            label: 'Trả thưởng tiền mặt',
            value: data.rewardsActivated ? 'Đã kích hoạt' : 'Chưa kích hoạt',
            hint: `${data.activeUserCount.toLocaleString('vi-VN')} / ${data.activationUsers.toLocaleString('vi-VN')} người dùng hoạt động cần đạt`,
          },
        ]}
      />
      <FilteredLeaderboard
        filter={props.filter}
        allCount={data.rankedCount}
        stale={stale}
        onPage={props.onPage}
        emptyText="Tháng này chưa ai có người tin tưởng tăng thêm."
        rewardHeader={data.rewardsActivated ? 'Thưởng nếu chốt bây giờ' : 'Thưởng (chưa kích hoạt)'}
        board={{
          ...data,
          rows: data.items.map(({ expectedReward, ...row }) => ({
            ...row,
            reward: expectedReward,
          })),
        }}
      />
    </>
  );
}
