'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AnalyticsFilters } from '../analytics/_components/analytics-chrome';
import { ReportPanel } from '../analytics/_components/report-panel';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { ActivityBreakdowns } from '@/components/user-activity/activity-breakdowns';
import { ActivityFilterBar } from '@/components/user-activity/activity-filter-bar';
import { ActivityHeatmap } from '@/components/user-activity/activity-heatmap';
import { ActivityKpis } from '@/components/user-activity/activity-kpis';
import { DailyActivity } from '@/components/user-activity/daily-activity';
import { TopUsersTable } from '@/components/user-activity/top-users-table';
import { ActivityPanel } from '@/components/user-activity/trends/activity-growth';
import { SignupsPanel, TotalUsersPanel } from '@/components/user-activity/trends/growth-panels';
import { TimeOfUse } from '@/components/user-activity/trends/time-of-use';
import { activityQuery, useActivityFilters, type ActivityView } from '@/hooks/useActivityFilters';
import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import {
  useUserActivityOverview,
  type UserActivityOverview,
} from '@/hooks/useUserActivityOverview';
import { useUserActivityTrends } from '@/hooks/useUserActivityTrends';

const DAY_MS = 86_400_000;
const VN_OFFSET_MS = 7 * 3_600_000;

/** `days` ngày lịch VN tính cả hôm nay: từ 0h (giờ VN) của ngày đầu tới hiện tại. */
function rangeOf(days: number): { dateFrom: string; dateTo: string } {
  const now = Date.now();
  const local = now + VN_OFFSET_MS;
  const todayStart = local - (local % DAY_MS) - VN_OFFSET_MS;
  return {
    dateFrom: new Date(todayStart - (days - 1) * DAY_MS).toISOString(),
    dateTo: new Date(now).toISOString(),
  };
}

const DEFAULT_DAYS = 7;

// Thống kê hoạt động người dùng — G9 (bổ sung ngoài 117 mục gốc, thảo luận 2026-08-17). Lọc theo khu = người dùng có Nhà
// trong bán kính khu; không tính cộng tác viên. Bọc Suspense vì bộ lọc đọc từ URL.
export default function UserActivityPage() {
  return (
    <React.Suspense fallback={<AdminSkeleton />}>
      <UserActivityContent />
    </React.Suspense>
  );
}

function UserActivityContent() {
  const { days, areaId } = useAnalyticsFilters(DEFAULT_DAYS);
  const filters = useActivityFilters();
  // Chốt mốc theo khoảng đã chọn: tính lại mỗi lần render sẽ đổi URL API liên tục và gọi lại không dừng.
  const range = React.useMemo(() => rangeOf(days), [days]);
  const params = {
    ...range,
    ...(areaId ? { areaId } : {}),
    ...activityQuery(filters),
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <AnalyticsFilters range area defaultDays={DEFAULT_DAYS} />
          <ActivityFilterBar filters={filters} />
        </div>
        <p className="text-xs text-stone-600">Không tính cộng tác viên. Giờ theo Việt Nam.</p>
      </div>
      <ViewSwitch
        value={filters.view}
        onChange={(view) => filters.set({ view: view === 'overview' ? '' : view })}
      />
      {filters.view === 'trends' ? (
        <TrendsView
          params={{
            ...params,
            ...(filters.month ? { month: filters.month } : {}),
            ...(filters.year ? { year: filters.year } : {}),
            ...(filters.growth ? { growth: filters.growth } : {}),
          }}
          onMonth={(month) => filters.set({ month })}
          onYear={(year) => filters.set({ year })}
          growthRange={filters.growth}
          onGrowthRange={(growth) => filters.set({ growth })}
        />
      ) : (
        <OverviewView params={params} days={days} />
      )}
    </div>
  );
}

const VIEWS: { id: ActivityView; label: string }[] = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'trends', label: 'Xu hướng & tăng trưởng' },
];

function ViewSwitch({
  value,
  onChange,
}: {
  value: ActivityView;
  onChange: (v: ActivityView) => void;
}) {
  return (
    <div role="tablist" aria-label="Góc nhìn" className="flex gap-1 border-b border-stone-200">
      {VIEWS.map((view) => (
        <button
          key={view.id}
          type="button"
          role="tab"
          aria-selected={view.id === value}
          onClick={() => onChange(view.id)}
          className={cn(
            '-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm',
            view.id === value
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-stone-600 hover:border-stone-300 hover:text-stone-900',
          )}
        >
          {view.label}
        </button>
      ))}
    </div>
  );
}

function OverviewView({ params, days }: { params: Record<string, string>; days: number }) {
  const { dateFrom = '', dateTo = '', areaId = '', ...extra } = params;
  const { overview, error } = useUserActivityOverview(dateFrom, dateTo, areaId, extra);
  return (
    <>
      <AdminError message={error} />
      {!overview && !error ? <AdminSkeleton rows={6} /> : null}
      {overview ? <Report data={overview} days={days} /> : null}
    </>
  );
}

function TrendsView(props: {
  params: Record<string, string>;
  onMonth: (month: string) => void;
  onYear: (year: string) => void;
  growthRange: string;
  onGrowthRange: (range: string) => void;
}) {
  const { trends, error } = useUserActivityTrends(props.params);
  if (error) return <AdminError message={error} />;
  if (!trends) return <AdminSkeleton rows={6} />;
  const growth = {
    growth: trends.growth,
    unit: trends.growthUnit,
    range: props.growthRange,
    onRange: props.onGrowthRange,
  };
  return (
    <>
      <ActivityPanel activity={trends.activity} />
      <TimeOfUse trends={trends} onMonth={props.onMonth} onYear={props.onYear} />
      <SignupsPanel {...growth} />
      <TotalUsersPanel {...growth} />
    </>
  );
}

function Report({ data, days }: { data: UserActivityOverview; days: number }) {
  return (
    <>
      <ActivityKpis data={data} days={days} />
      <ReportPanel
        title="Người hoạt động theo ngày"
        description="Rê chuột vào cột để xem số lượt mở app."
      >
        <DailyActivity days={data.daily} />
      </ReportPanel>
      <ReportPanel
        title="Khung giờ trong tuần"
        description="Lượt mở app theo thứ và giờ (giờ Việt Nam) — chọn giờ gửi thông báo, đăng bài khởi động."
      >
        <ActivityHeatmap cells={data.heatmap} />
      </ReportPanel>
      <ActivityBreakdowns data={data} days={days} />
      <ReportPanel
        title="Dùng nhiều nhất"
        description="10 người có tổng thời gian dùng app cao nhất trong kỳ."
        flush
      >
        <TopUsersTable users={data.topUsers} />
      </ReportPanel>
    </>
  );
}
