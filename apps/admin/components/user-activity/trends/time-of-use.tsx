'use client';

import { Headline } from './headline';

import { ReportPanel } from '@/app/(dashboard)/analytics/_components/report-panel';
import { AdminSelect } from '@/components/admin-select';
import { ColumnChart, type ColumnDatum } from '@/components/charts/column-chart';
import type { TrendBucket, UserActivityTrends } from '@/hooks/useUserActivityTrends';
import { MONTH_SHORT, peakOf, recentMonths, recentYears } from '@/lib/activity-trends-format';

const num = (value: number) => value.toLocaleString('vi-VN');
const lines = (b: TrendBucket) => [
  `${num(b.users)} người hoạt động`,
  `${num(b.sessions)} lượt mở app`,
];

// Người hoạt động theo GIỜ trong ngày (gộp cả kỳ), NGÀY trong tháng và THÁNG trong năm. "Người" = số người khác nhau có
// mở app trong cột đó; lượt mở nằm trong bong bóng.
export function TimeOfUse(props: {
  trends: UserActivityTrends;
  onMonth: (month: string) => void;
  onYear: (year: string) => void;
}) {
  const { trends } = props;
  return (
    <>
      <HourPanel hours={trends.byHour} />
      <div className="grid gap-4 xl:grid-cols-2">
        <DayOfMonthPanel data={trends.byDayOfMonth} onMonth={props.onMonth} />
        <MonthPanel data={trends.byMonth} onYear={props.onYear} />
      </div>
    </>
  );
}

function HourPanel({ hours }: { hours: TrendBucket[] }) {
  const peak = peakOf(hours, (h) => h.users);
  const data: ColumnDatum[] = hours.map((h) => ({
    key: h.key,
    tick: h.key % 3 === 0 ? `${h.key}h` : '',
    value: h.users,
    title: `${h.key}h–${h.key + 1}h`,
    lines: lines(h),
  }));
  return (
    <ReportPanel
      title="Người hoạt động theo giờ trong ngày"
      description="Gộp mọi ngày trong kỳ, giờ Việt Nam — giờ nào nhiều người mở app nhất để gửi thông báo, đăng bài."
      aside={
        <Headline value={peak ? `${peak.key}h–${peak.key + 1}h` : '—'} caption="đông người nhất" />
      }
    >
      <ColumnChart data={data} label="Người hoạt động theo giờ" />
    </ReportPanel>
  );
}

function DayOfMonthPanel(props: {
  data: UserActivityTrends['byDayOfMonth'];
  onMonth: (month: string) => void;
}) {
  const [year, month] = props.data.month.split('-').map(Number);
  const peak = peakOf(props.data.days, (d) => d.users);
  const data: ColumnDatum[] = props.data.days.map((d) => ({
    key: d.key,
    tick: d.key === 1 || d.key % 5 === 0 ? String(d.key) : '',
    value: d.users,
    title: `Ngày ${d.key}/${month}/${year}`,
    lines: lines(d),
  }));
  return (
    <ReportPanel
      title="Theo ngày trong tháng"
      description={
        peak
          ? `Đông nhất ngày ${peak.key}/${month} (${num(peak.users)} người).`
          : 'Tháng này chưa có ai mở app.'
      }
      aside={
        <AdminSelect
          size="sm"
          ariaLabel="Chọn tháng"
          className="min-w-40"
          value={props.data.month}
          onChange={props.onMonth}
          options={recentMonths(12)}
        />
      }
    >
      <ColumnChart data={data} label="Người hoạt động theo ngày trong tháng" />
    </ReportPanel>
  );
}

function MonthPanel(props: {
  data: UserActivityTrends['byMonth'];
  onYear: (year: string) => void;
}) {
  const signups = props.data.months.reduce((sum, m) => sum + m.newUsers, 0);
  const data: ColumnDatum[] = props.data.months.map((m) => ({
    key: m.key,
    tick: MONTH_SHORT[m.key - 1] ?? '',
    value: m.users,
    title: `Tháng ${m.key}/${props.data.year}`,
    lines: [...lines(m), `${num(m.newUsers)} người đăng ký mới`],
  }));
  return (
    <ReportPanel
      title="Theo tháng trong năm"
      description={`Người hoạt động mỗi tháng. Cả năm ${num(signups)} người đăng ký mới.`}
      aside={
        <AdminSelect
          size="sm"
          ariaLabel="Chọn năm"
          className="min-w-28"
          value={String(props.data.year)}
          onChange={props.onYear}
          options={recentYears(3).map((y) => ({ value: String(y), label: `Năm ${y}` }))}
        />
      }
    >
      <ColumnChart data={data} label="Người hoạt động theo tháng" />
    </ReportPanel>
  );
}
