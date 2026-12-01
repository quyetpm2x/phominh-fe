'use client';

import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { FinalizedBoard } from '@/components/leaderboard/finalized-board';
import { LeaderboardToolbar, type BoardMode } from '@/components/leaderboard/leaderboard-toolbar';
import { LiveBoard } from '@/components/leaderboard/live-board';
import { useLeaderboardPeriods } from '@/hooks/useAdminLeaderboard';
import { currentVnPeriod, periodLabel, type LeaderboardFilter } from '@/lib/leaderboard-format';

// Bảng xếp hạng thưởng (tai-lieu-chuc-nang.md #116, I2) — CHỈ XEM. Tab "đang chạy" = bảng sống (giống tab "Tháng này" trong
// app); tab "đã chốt" chọn 1 tháng trước = kết quả LeaderboardSnapshot (cron ngày 1 hằng tháng). Bộ lọc tên / thưởng giữ
// nguyên khi đổi tab hay đổi tháng để so cùng 1 người qua các kỳ.
export default function LeaderboardSnapshotsPage() {
  const periods = useLeaderboardPeriods();
  const [mode, setMode] = React.useState<BoardMode>('live');
  const [month, setMonth] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<LeaderboardFilter>({ search: '', reward: 'all' });
  // Trang của bảng: đổi bộ lọc / tab / tháng thì về trang 1.
  const [page, setPage] = React.useState(1);
  const current = currentVnPeriod();
  const finalized = (periods.data ?? []).filter((p) => p.period !== current);
  // Chưa chọn tháng → tháng chốt gần nhất.
  const meta = finalized.find((p) => p.period === month) ?? finalized[0];
  return (
    <section
      aria-label="Bảng xếp hạng thưởng"
      className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
    >
      <LeaderboardToolbar
        mode={mode}
        liveLabel={`${periodLabel(current)} · đang chạy`}
        onMode={(next) => {
          setMode(next);
          setPage(1);
        }}
        months={finalized.map((p) => ({ value: p.period, label: periodLabel(p.period) }))}
        monthsLoading={periods.loading}
        month={meta?.period ?? null}
        onMonth={(next) => {
          setMonth(next);
          setPage(1);
        }}
        filter={filter}
        onFilter={(patch) => {
          setFilter((value) => ({ ...value, ...patch }));
          setPage(1);
        }}
      />
      {mode === 'live' ? (
        <LiveBoard filter={filter} page={page} onPage={setPage} />
      ) : meta ? (
        <FinalizedBoard meta={meta} filter={filter} page={page} onPage={setPage} />
      ) : (
        <FinalEmpty error={periods.error} loading={periods.data === null} />
      )}
    </section>
  );
}

function FinalEmpty({ error, loading }: { error: string | null; loading: boolean }) {
  if (error) return <AdminError message={error} className="m-5" />;
  if (loading) {
    return (
      <div className="px-5 py-3">
        <AdminSkeleton rows={4} compact />
      </div>
    );
  }
  return (
    <p className="px-5 py-10 text-center text-sm text-stone-600">
      Chưa có tháng nào được chốt. Kỳ đầu tiên chốt vào ngày 1 tháng sau.
    </p>
  );
}
