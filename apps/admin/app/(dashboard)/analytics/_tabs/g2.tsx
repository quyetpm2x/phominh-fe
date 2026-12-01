'use client';

import { BarList } from '../_components/bar-list';
import { DailyBars } from '../_components/daily-bars';
import { ReportPanel } from '../_components/report-panel';
import { SnapshotTable, type SnapshotColumn } from '../_components/snapshot-table';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, SkeletonBlock } from '@/components/admin-loading';
import { useAdminResource } from '@/hooks/useAdminResource';
import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import { fillDailySeries, latestValue } from '@/lib/daily-series';
import { formatPercent } from '@/lib/fresh-feed';
import { POST_TOPIC_LABELS } from '@/lib/post-topics';

const fmt = (n: number) => n.toLocaleString('vi-VN');

const COLUMNS: SnapshotColumn[] = [
  { header: 'Bài mới', render: (i) => fmt(i.metrics.g2.newPostsCount) },
  { header: 'Dòng tin trống', render: (i) => formatPercent(i.metrics.g2.emptyFeedPercent ?? null) },
  {
    header: 'Tuổi TB bài lúc xem',
    render: (i) =>
      i.metrics.g2.avgPostAgeHoursWhenViewed === null
        ? '—'
        : `${fmt(i.metrics.g2.avgPostAgeHoursWhenViewed)} giờ`,
  },
];

interface SnapshotDay {
  snapshotDate: string;
  metrics: { g2?: { emptyFeedPercent?: number | null } };
}

// Sức khỏe nội dung — G2. "Dòng tin trống" tính theo lượt mở app: trong bán kính Nhà không có bài nào còn hiệu lực
// (càng thấp càng tốt). Bố cục: xu hướng dòng tin trống → chủ đề bài + bảng theo khu.
export function AnalyticsG2() {
  const { query, days } = useAnalyticsFilters();
  return (
    <>
      <div className="mt-4 flex flex-col gap-4">
        <EmptyFeedPanel query={query} days={days} />
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <TopicsPanel query={query} days={days} />
          <SnapshotTable columns={COLUMNS} />
        </div>
      </div>
    </>
  );
}

function EmptyFeedPanel({ query, days }: { query: string; days: number }) {
  const { data, error } = useAdminResource<SnapshotDay[]>(
    `/api/admin/analytics/snapshot-history?${query}`,
  );
  const series = fillDailySeries(
    (data ?? []).map((day) => ({
      day: day.snapshotDate,
      percent: day.metrics.g2?.emptyFeedPercent ?? null,
    })),
    days,
  );
  const latest = latestValue(series);
  return (
    <ReportPanel
      title="Lượt mở app thấy dòng tin trống"
      description="Trong bán kính Nhà không còn bài nào hiệu lực khi người dùng mở app — càng thấp càng tốt."
      aside={
        data ? (
          <div className="text-right">
            <div className="text-2xl font-semibold tracking-tight text-stone-900">
              {formatPercent(latest)}
            </div>
            <div className="text-xs text-stone-600">ngày gần nhất có số</div>
          </div>
        ) : error ? null : (
          <SkeletonBlock className="h-12 w-24" />
        )
      }
    >
      <AdminError message={error} />
      {!data && !error ? <AdminSkeleton rows={3} compact /> : null}
      {data ? (
        <DailyBars
          label="% lượt mở app thấy dòng tin trống theo ngày"
          days={series}
          height={200}
          emptyText="Chưa có bản tính"
        />
      ) : null}
    </ReportPanel>
  );
}

function TopicsPanel({ query, days }: { query: string; days: number }) {
  const { data, error } = useAdminResource<{ topic: string; posts: number }[]>(
    `/api/admin/analytics/topics?${query}`,
  );
  const total = (data ?? []).reduce((sum, row) => sum + row.posts, 0);
  const max = Math.max(1, ...(data ?? []).map((row) => row.posts));
  return (
    <ReportPanel
      title="Bài theo chủ đề"
      description={
        data ? (
          `${fmt(total)} bài trong ${days} ngày gần nhất, không tính bài mồi và bài đã gỡ.`
        ) : error ? undefined : (
          <SkeletonBlock className="h-3 w-72 max-w-full align-middle" />
        )
      }
    >
      <AdminError message={error} />
      {!data && !error ? <AdminSkeleton rows={3} compact /> : null}
      {data ? (
        <BarList
          empty="Chưa có bài nào trong kỳ này."
          items={[...data]
            .sort((a, b) => b.posts - a.posts)
            .map((row) => ({
              label: POST_TOPIC_LABELS[row.topic] ?? row.topic,
              value: `${fmt(row.posts)} · ${formatPercent(Math.round((row.posts / Math.max(1, total)) * 1000) / 10)}`,
              ratio: row.posts / max,
            }))}
        />
      ) : null}
    </ReportPanel>
  );
}
