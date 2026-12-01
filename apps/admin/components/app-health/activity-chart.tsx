'use client';

import * as React from 'react';

import { SharedCrosshair, SharedTooltip } from './activity-hover';

import type { ColumnDatum } from '@/components/charts/column-chart';
import { LineChart } from '@/components/charts/line-chart';
import type { AppHealth } from '@/hooks/useAppHealth';

type Day = AppHealth['trend'][number];

const fmt = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const dayLabel = (day: string) => {
  const [, month, date] = day.split('-');
  return `${Number(date)}/${Number(month)}`;
};

/** Ba dãy cùng trục ngày, mỗi dãy 1 thang riêng (không gộp 2 trục y vào 1 biểu đồ). */
const SERIES: {
  key: string;
  title: string;
  value: (day: Day) => number;
  integer: boolean;
  summary: (trend: Day[]) => string;
}[] = [
  {
    key: 'users',
    title: 'Người hoạt động',
    value: (day) => day.activeUsers,
    integer: true,
    summary: (trend) => `cao nhất ${fmt(Math.max(0, ...trend.map((d) => d.activeUsers)))} người`,
  },
  {
    key: 'sessions',
    title: 'Lượt mở app',
    value: (day) => day.sessions,
    integer: true,
    summary: (trend) => `tổng ${fmt(trend.reduce((sum, d) => sum + d.sessions, 0))} lượt`,
  },
  {
    key: 'minutes',
    title: 'Phút dùng app TB / người',
    value: (day) => day.minutesPerUser ?? 0,
    integer: false,
    summary: (trend) => {
      const known = trend.flatMap((d) => (d.minutesPerUser === null ? [] : [d.minutesPerUser]));
      return known.length
        ? `trung bình ${fmt(known.reduce((a, b) => a + b, 0) / known.length)} phút`
        : 'chưa có phiên đóng';
    },
  },
];

/** Bong bóng giống nhau ở cả 3 dãy: đủ 3 số của ngày đó. */
function dayLines(day: Day): string[] {
  return [
    `${fmt(day.activeUsers)} người hoạt động`,
    `${fmt(day.sessions)} lượt mở app`,
    day.minutesPerUser === null
      ? 'Chưa có phiên đóng để tính thời lượng'
      : `${fmt(day.minutesPerUser)} phút dùng app / người`,
  ];
}

function toPoints(trend: Day[], value: (day: Day) => number, withTicks: boolean): ColumnDatum[] {
  const every = Math.max(1, Math.ceil(trend.length / 10));
  return trend.map((day, index) => ({
    key: day.day,
    tick: withTicks && (index % every === 0 || index === trend.length - 1) ? dayLabel(day.day) : '',
    value: value(day),
    title: dayLabel(day.day),
    lines: dayLines(day),
  }));
}

// Hoạt động mỗi ngày (giờ VN, không tính CTV): 3 biểu đồ đường nhỏ xếp chồng, chung trục ngày — người hoạt động, lượt mở
// app, phút dùng app TB / người. Mỗi dãy thang riêng vì độ lớn khác hẳn nhau; chỉ dãy cuối ghi nhãn ngày. Rê chuột ở dãy
// nào cũng đồng bộ cả 3: 1 vạch dọc xuyên suốt, chấm trên từng đường, 1 bong bóng đủ 3 số.
export function ActivityChart({
  trend,
  days,
  controls,
}: {
  trend: Day[];
  days: number;
  /** Bộ lọc kỳ đặt cạnh tiêu đề. */
  controls?: React.ReactNode;
}) {
  const [active, setActive] = React.useState<number | null>(null);
  const hovered = active === null ? undefined : trend[active];
  const xOf = (index: number) => ((index + 0.5) / Math.max(1, trend.length)) * 100;
  return (
    <figure className="rounded-xl border border-stone-200 bg-white p-4">
      <figcaption className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-sm font-semibold text-stone-900">Hoạt động mỗi ngày</span>
          <p className="mt-0.5 text-xs text-stone-600">{days} ngày · không tính cộng tác viên</p>
        </div>
        {controls}
      </figcaption>
      <div className="relative" onMouseLeave={() => setActive(null)}>
        <div className="space-y-5">
          {SERIES.map((series, index) => (
            <section key={series.key} aria-label={series.title}>
              <div className="mb-2 flex items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-stone-800">{series.title}</span>
                <span className="tabular-nums text-stone-600">{series.summary(trend)}</span>
              </div>
              <LineChart
                data={toPoints(trend, series.value, index === SERIES.length - 1)}
                label={`${series.title}, ${days} ngày qua`}
                height="h-24"
                integer={series.integer}
                sync={{ active, onActive: setActive }}
              />
            </section>
          ))}
        </div>
        {hovered && active !== null ? (
          <>
            <SharedCrosshair x={xOf(active)} />
            <SharedTooltip
              x={xOf(active)}
              title={dayLabel(hovered.day)}
              lines={dayLines(hovered)}
            />
          </>
        ) : null}
      </div>
    </figure>
  );
}
