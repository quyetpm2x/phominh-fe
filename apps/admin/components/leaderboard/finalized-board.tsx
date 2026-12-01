'use client';

import { BoardFacts } from './board-facts';
import { FilteredLeaderboard } from './filtered-leaderboard';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { useFinalizedLeaderboard, type LeaderboardPeriod } from '@/hooks/useAdminLeaderboard';
import { leaderboardQuery, vnDate, type LeaderboardFilter } from '@/lib/leaderboard-format';
import { formatVnd } from '@/lib/number-format';

// Kết quả chính thức của tháng đã chốt (LeaderboardSnapshot), như tab "Tháng trước" trong app.
export function FinalizedBoard({
  meta,
  filter,
  page,
  onPage,
}: {
  meta: LeaderboardPeriod;
  filter: LeaderboardFilter;
  page: number;
  onPage: (page: number) => void;
}) {
  const board = useFinalizedLeaderboard(meta.period, leaderboardQuery(filter, page));
  return (
    <>
      <BoardFacts
        items={[
          { label: 'Chốt ngày', value: vnDate(meta.finalizedAt) },
          { label: 'Người được xếp hạng', value: meta.users.toLocaleString('vi-VN') },
          {
            label: 'Tổng thưởng đã phát',
            value: formatVnd(meta.totalReward),
            hint:
              meta.totalReward === 0 ? 'Tháng này chưa đạt mốc kích hoạt trả thưởng' : undefined,
          },
        ]}
      />
      {board.data ? null : <AdminError message={board.error} className="m-5" />}
      {board.data ? (
        <FilteredLeaderboard
          filter={filter}
          allCount={meta.users}
          stale={board.stale}
          onPage={onPage}
          emptyText="Tháng này không có ai được xếp hạng."
          rewardHeader="Thưởng đã phát"
          board={board.data}
        />
      ) : board.error ? null : (
        <AdminSkeleton />
      )}
    </>
  );
}
