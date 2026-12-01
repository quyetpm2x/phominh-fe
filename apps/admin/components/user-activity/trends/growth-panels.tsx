'use client';

import { ticksFor } from './activity-growth';
import { Headline } from './headline';

import { ReportPanel } from '@/app/(dashboard)/analytics/_components/report-panel';
import { AdminSelect } from '@/components/admin-select';
import { ColumnChart, type ColumnDatum } from '@/components/charts/column-chart';
import { LineChart } from '@/components/charts/line-chart';
import type { UserActivityTrends } from '@/hooks/useUserActivityTrends';
import { averageOf, GROWTH_RANGES, monthTick, monthTitle } from '@/lib/activity-trends-format';
import { longDay } from '@/lib/fresh-feed';
import { formatCount } from '@/lib/number-format';

const NOTE =
  'Theo ngày đăng ký, không tính cộng tác viên. Chỉ lọc theo khu — bộ lọc thiết bị / nhóm / 1 người không áp cho đăng ký.';

type GrowthRow = UserActivityTrends['growth'][number];
type Unit = UserActivityTrends['growthUnit'];

interface GrowthProps {
  growth: GrowthRow[];
  unit: Unit;
  /** '' = theo kỳ đang xem; giữ trên URL. */
  range: string;
  onRange: (range: string) => void;
}

function growthData(growth: GrowthRow[], unit: Unit, valueOf: (g: GrowthRow) => number) {
  const dayTick = ticksFor(growth.map((g) => g.day));
  return growth.map<ColumnDatum>((g, i) => ({
    key: g.day,
    tick: unit === 'month' ? monthTick(g.day, i === 0) : dayTick(i),
    value: valueOf(g),
    title: unit === 'month' ? monthTitle(g.day) : longDay(g.day),
    lines: [
      `${formatCount(g.newUsers)} người đăng ký mới`,
      `Tổng ${formatCount(g.totalUsers)} người dùng`,
    ],
  }));
}

function RangeSelect({ range, onRange }: Pick<GrowthProps, 'range' | 'onRange'>) {
  return (
    <AdminSelect
      size="sm"
      ariaLabel="Khoảng thời gian tăng trưởng"
      className="min-w-44"
      value={range}
      onChange={onRange}
      options={GROWTH_RANGES}
    />
  );
}

function Aside(props: Pick<GrowthProps, 'range' | 'onRange'> & { value: string; caption: string }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      <RangeSelect range={props.range} onRange={props.onRange} />
      <Headline value={props.value} caption={props.caption} />
    </div>
  );
}

export function SignupsPanel(props: GrowthProps) {
  const { growth, unit } = props;
  const added = growth.reduce((sum, g) => sum + g.newUsers, 0);
  const per = unit === 'month' ? 'tháng' : 'ngày';
  return (
    <ReportPanel
      title={`Đăng ký mới mỗi ${per}`}
      description={`${NOTE} Trung bình ${formatCount(averageOf(growth, (g) => g.newUsers))} người/${per}.`}
      aside={<Aside {...props} value={`+${formatCount(added)}`} caption="người mới trong khoảng" />}
    >
      <ColumnChart
        data={growthData(growth, unit, (g) => g.newUsers)}
        label={`Đăng ký mới mỗi ${per}`}
      />
    </ReportPanel>
  );
}

// Khác thang với cột đăng ký nên tách khung riêng.
export function TotalUsersPanel(props: GrowthProps) {
  const { growth, unit } = props;
  const first = growth[0];
  const last = growth[growth.length - 1];
  const added = growth.reduce((sum, g) => sum + g.newUsers, 0);
  const before = first ? first.totalUsers - first.newUsers : 0;
  const rate = before > 0 ? Math.round((added / before) * 1000) / 10 : null;
  return (
    <ReportPanel
      title="Tổng người dùng"
      description={NOTE}
      aside={
        <Aside
          {...props}
          value={last ? formatCount(last.totalUsers) : '—'}
          caption={rate === null ? 'người dùng' : `người dùng · tăng ${rate}% trong khoảng`}
        />
      }
    >
      <LineChart
        data={growthData(growth, unit, (g) => g.totalUsers)}
        label="Tổng người dùng cộng dồn"
        baseline="fit"
      />
    </ReportPanel>
  );
}
