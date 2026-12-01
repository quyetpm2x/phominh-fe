import { cn } from '@pho-minh/ui';

import { LeaderboardTable } from './leaderboard-table';

import { PaginationControls } from '@/components/pagination-controls';
import type { LeaderboardPage } from '@/hooks/useAdminLeaderboard';
import type { LeaderboardFilter } from '@/lib/leaderboard-format';

// Giữ hạng gốc để không ai tưởng người đứng đầu kết quả tìm là hạng 1.
export function FilteredLeaderboard(props: {
  board: LeaderboardPage;
  allCount: number;
  filter: LeaderboardFilter;
  rewardHeader: string;
  emptyText: string;
  stale: boolean;
  onPage: (page: number) => void;
}) {
  const { board } = props;
  const narrowed = props.filter.search.trim() !== '' || props.filter.reward !== 'all';
  if (board.total === 0) {
    return (
      <p className="border-t border-stone-200 px-5 py-10 text-center text-sm text-stone-600">
        {props.allCount === 0 ? props.emptyText : 'Không có ai khớp bộ lọc.'}
      </p>
    );
  }
  const totalPages = Math.max(1, Math.ceil(board.total / board.pageSize));
  return (
    <div aria-busy={props.stale} className={cn('transition-opacity', props.stale && 'opacity-50')}>
      {narrowed ? (
        <p className="border-t border-stone-200 px-5 py-2 text-xs tabular-nums text-stone-600">
          Khớp{' '}
          <span className="font-semibold text-stone-900">
            {board.total.toLocaleString('vi-VN')}
          </span>{' '}
          / {props.allCount.toLocaleString('vi-VN')} người
        </p>
      ) : null}
      <LeaderboardTable rewardHeader={props.rewardHeader} rows={board.rows} />
      {totalPages > 1 ? (
        <div className="border-t border-stone-200 px-5 pb-4">
          <PaginationControls
            page={board.page}
            totalPages={totalPages}
            total={board.total}
            unit="người"
            loading={props.stale}
            onChange={props.onPage}
          />
        </div>
      ) : null}
    </div>
  );
}
