'use client';

import * as React from 'react';

import { CountBars } from '../../_components/count-bars';

import { PeriodPicker } from './period-picker';

import { fillDailyCounts, sumCounts, type DailyCount } from '@/lib/count-chart';

export interface ChartSeries {
  key: string;
  label: string;
  points: DailyCount[];
  /** Số đầy đủ, vd "12 phiếu" / "300.000₫". */
  format: (value: number) => string;
}

// Biểu đồ theo ngày trong 1 khối G10. Nhiều chuỗi (vd phiếu mới / phiếu bị rút) thì chọn xem từng chuỗi — không chồng 2
// chuỗi khác cỡ số lên cùng 1 trục. Góc phải: tổng của chuỗi đang xem trong kỳ.
export function SeriesChart({ series, days }: { series: ChartSeries[]; days: number }) {
  const [selected, setSelected] = React.useState(series[0]?.key ?? '');
  const current = series.find((item) => item.key === selected) ?? series[0];
  if (!current) return null;
  const points = fillDailyCounts(current.points, days);
  return (
    <div className="border-t border-stone-200 px-5 pb-4 pt-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        {series.length > 1 ? (
          <PeriodPicker
            label="Chuỗi số trên biểu đồ"
            value={current.key}
            options={series.map((item) => ({ value: item.key, label: item.label }))}
            onChange={setSelected}
          />
        ) : (
          <h3 className="text-sm font-semibold text-stone-700">{current.label} mỗi ngày</h3>
        )}
        <p className="text-xs text-stone-600">
          Tổng {days} ngày:{' '}
          <span className="font-semibold tabular-nums text-stone-900">
            {current.format(sumCounts(points))}
          </span>
        </p>
      </div>
      <CountBars
        days={points}
        label={`${current.label} theo ngày, ${days} ngày gần nhất`}
        format={current.format}
      />
    </div>
  );
}
