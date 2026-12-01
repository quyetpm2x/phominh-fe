'use client';

import { DailyBars } from '../_components/daily-bars';
import { ReportPanel } from '../_components/report-panel';
import { SnapshotTable, type SnapshotColumn } from '../_components/snapshot-table';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { useAdminResource } from '@/hooks/useAdminResource';
import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import { fillDailySeries, latestValue } from '@/lib/daily-series';
import { formatPercent } from '@/lib/fresh-feed';

interface SnapshotDay {
  snapshotDate: string;
  metrics: { g4?: { retentionD1: number | null; retentionD7: number | null } };
}

const COLUMNS: SnapshotColumn[] = [
  { header: 'Quay lại sau 1 ngày', render: (i) => formatPercent(i.metrics.g4.retentionD1) },
  { header: 'Sau 7 ngày', render: (i) => formatPercent(i.metrics.g4.retentionD7) },
  { header: 'Sau 30 ngày', render: (i) => formatPercent(i.metrics.g4.retentionD30) },
];

const SERIES = [
  { key: 'retentionD1', title: 'Quay lại sau 1 ngày (D1)' },
  { key: 'retentionD7', title: 'Quay lại sau 7 ngày (D7)' },
] as const;

// Giữ chân người dùng — G4 (tai-lieu-chuc-nang.md #107). Retention kiểu cổ điển (không luỹ kế): trong nhóm đăng ký
// đúng N ngày trước, bao nhiêu % có mở app đúng vào ngày đang xét. Ngày trống = nhóm đăng ký ngày đó rỗng. D1 và D7 đặt
// cạnh nhau (2 biểu đồ, cùng trục 0–100%) thay vì chồng 2 đường lên 1 trục.
export function AnalyticsG4() {
  const { query, days } = useAnalyticsFilters();
  const { data, error } = useAdminResource<SnapshotDay[]>(
    `/api/admin/analytics/snapshot-history?${query}`,
  );
  return (
    <>
      <div className="mt-4 flex flex-col gap-4">
        <AdminError message={error} />
        {!data && !error ? <AdminSkeleton rows={4} /> : null}
        {data ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {SERIES.map((series) => (
              <RetentionPanel
                key={series.key}
                title={series.title}
                days={days}
                data={data}
                field={series.key}
              />
            ))}
          </div>
        ) : null}
        <SnapshotTable columns={COLUMNS} />
      </div>
    </>
  );
}

function RetentionPanel(props: {
  title: string;
  days: number;
  data: SnapshotDay[];
  field: 'retentionD1' | 'retentionD7';
}) {
  const series = fillDailySeries(
    props.data.map((day) => ({
      day: day.snapshotDate,
      percent: day.metrics.g4?.[props.field] ?? null,
    })),
    props.days,
  );
  return (
    <ReportPanel
      title={props.title}
      description="% người trong nhóm đăng ký có mở app đúng ngày đó."
      aside={
        <div className="text-right">
          <div className="text-2xl font-semibold tracking-tight text-stone-900">
            {formatPercent(latestValue(series))}
          </div>
          <div className="text-xs text-stone-600">ngày gần nhất có số</div>
        </div>
      }
    >
      <DailyBars label={props.title} days={series} height={200} emptyText="Chưa có nhóm đăng ký" />
    </ReportPanel>
  );
}
