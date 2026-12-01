'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { Headline } from './headline';

import { ReportPanel } from '@/app/(dashboard)/analytics/_components/report-panel';
import type { ColumnDatum } from '@/components/charts/column-chart';
import { LineChart } from '@/components/charts/line-chart';
import type { UserActivityTrends } from '@/hooks/useUserActivityTrends';
import { averageOf } from '@/lib/activity-trends-format';
import { longDay, shortDay, tickIndexes } from '@/lib/fresh-feed';

const num = (value: number) => value.toLocaleString('vi-VN');

const METRICS = [
  { id: 'dau', label: 'Theo ngày', long: 'trong ngày' },
  { id: 'wau', label: '7 ngày', long: 'trong 7 ngày gần nhất' },
  { id: 'mau', label: '30 ngày', long: 'trong 30 ngày gần nhất' },
] as const;
type Metric = (typeof METRICS)[number]['id'];

/** Nhãn trục ngang thưa (tối đa 8) cho dãy ngày. */
export const ticksFor = (days: readonly string[]) => {
  const keep = new Set(tickIndexes(days.length, 8));
  return (i: number) => (keep.has(i) ? shortDay(days[i] ?? '') : '');
};

// Biểu đồ hoạt động: người hoạt động trong ngày / 7 ngày / 30 ngày cuốn chiếu tới từng ngày (xem 1 thước đo mỗi lần,
// không chồng 3 đường khác thang).
export function ActivityPanel({ activity }: { activity: UserActivityTrends['activity'] }) {
  const [metric, setMetric] = React.useState<Metric>('dau');
  const info = METRICS.find((m) => m.id === metric)!;
  const tick = ticksFor(activity.map((a) => a.day));
  const data: ColumnDatum[] = activity.map((a, i) => ({
    key: a.day,
    tick: tick(i),
    value: a[metric],
    title: longDay(a.day),
    lines: [
      `${num(a.dau)} người trong ngày`,
      `${num(a.wau)} người trong 7 ngày`,
      `${num(a.mau)} người trong 30 ngày`,
    ],
  }));
  const last = activity[activity.length - 1];
  const stickiness = last && last.mau ? Math.round((last.dau / last.mau) * 100) : null;
  return (
    <ReportPanel
      title="Biểu đồ hoạt động"
      description={`Số người có mở app ${info.long}, tính tới từng ngày. Trung bình ${num(averageOf(activity, (a) => a[metric]))} người.`}
      aside={
        <div className="flex flex-wrap items-center justify-end gap-3">
          <MetricSwitch value={metric} onChange={setMetric} />
          <Headline
            value={stickiness === null ? '—' : `${stickiness}%`}
            caption="người tháng mở app hôm nay"
          />
        </div>
      }
    >
      <LineChart data={data} label={`Người hoạt động ${info.long}`} />
    </ReportPanel>
  );
}

function MetricSwitch({ value, onChange }: { value: Metric; onChange: (m: Metric) => void }) {
  return (
    <div
      role="group"
      aria-label="Thước đo"
      className="flex gap-0.5 rounded-lg border border-stone-200 bg-stone-50 p-0.5"
    >
      {METRICS.map((m) => (
        <button
          key={m.id}
          type="button"
          aria-pressed={m.id === value}
          onClick={() => onChange(m.id)}
          className={cn(
            'rounded-md px-2.5 py-1 text-xs',
            m.id === value
              ? 'bg-white font-semibold text-stone-900 shadow-sm'
              : 'text-stone-600 hover:text-stone-900',
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
