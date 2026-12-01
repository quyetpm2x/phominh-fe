'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { ChartLegend, ChartTooltip, YGrid } from './chart-parts';

import { niceMax } from '@/lib/activity-trends-format';

export interface MultiSeries {
  id: string;
  label: string;
  color: string;
}

export interface MultiDatum {
  key: string;
  tick: string;
  title: string;
  /** Giá trị từng chuỗi theo id; null = không có số (nhóm: bỏ cột; chồng: coi như 0). */
  values: Record<string, number | null>;
  /** Dòng thêm dưới các chuỗi trong bong bóng. */
  extra?: string[];
}

type Mode = 'stack' | 'percent' | 'group';

const num = (value: number) => value.toLocaleString('vi-VN');
const sumOf = (d: MultiDatum) => Object.values(d.values).reduce<number>((s, v) => s + (v ?? 0), 0);

/** Đỉnh trục: 100 cho %; tổng lớn nhất khi chồng; giá trị lớn nhất khi xếp nhóm. */
function topOf(data: MultiDatum[], mode: Mode) {
  if (mode === 'percent') return 100;
  const values = data.map((d) =>
    mode === 'stack' ? sumOf(d) : Math.max(0, ...Object.values(d.values).map((v) => v ?? 0)),
  );
  return niceMax(Math.max(0, ...values));
}

function tooltipLines(
  d: MultiDatum,
  series: readonly MultiSeries[],
  mode: Mode,
  format: (value: number | null) => string,
) {
  const total = sumOf(d);
  return [
    ...series.map((s) => {
      const v = d.values[s.id] ?? null;
      const share =
        mode !== 'group' && total > 0 && v !== null ? ` (${Math.round((v / total) * 100)}%)` : '';
      return `${s.label}: ${format(v)}${share}`;
    }),
    ...(d.extra ?? []),
  ];
}

// Cột nhiều chuỗi, 1 trục: 'stack' chồng số lượng, 'percent' chồng tỉ phần 100%, 'group' cột cạnh nhau để so 2–3 chuỗi
// cùng đơn vị. Có chú giải, khe trắng 2px giữa các phần, bong bóng ghi đủ số; `format` định dạng giá trị trong bong bóng.
export function MultiColumnChart(props: {
  series: readonly MultiSeries[];
  data: MultiDatum[];
  mode: Mode;
  label: string;
  height?: string;
  format?: (value: number | null) => string;
  /** Đỉnh trục cố định (vd 100 cho tỉ lệ %) thay vì co theo số lớn nhất. */
  max?: number;
  /** Hậu tố nhãn trục, vd '%'. */
  unit?: string;
}) {
  const { series, data, mode, height = 'h-52' } = props;
  const [active, setActive] = React.useState<number | null>(null);
  const top = props.max ?? topOf(data, mode);
  const format = props.format ?? ((v: number | null) => (v === null ? '—' : num(v)));
  const lines = (d: MultiDatum) => tooltipLines(d, series, mode, format);
  const current = active === null ? undefined : data[active];
  return (
    <div className="flex flex-col gap-3">
      <ChartLegend series={series} />
      <div className="relative pl-9">
        <YGrid top={top} className={height} unit={props.unit} />
        <ul
          aria-label={props.label}
          className={cn('relative flex items-stretch gap-[3px]', height)}
          onMouseLeave={() => setActive(null)}
        >
          {data.map((d, i) => (
            <li
              key={d.key}
              className="flex h-full flex-1 items-end"
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <span className="sr-only">{`${d.title}: ${lines(d).join(', ')}`}</span>
              <Column datum={d} series={series} mode={mode} top={top} highlight={i === active} />
            </li>
          ))}
        </ul>
        <div
          aria-hidden="true"
          className="mt-1.5 flex gap-[3px] text-xs tabular-nums text-stone-600"
        >
          {data.map((d) => (
            <span key={d.key} className="flex-1 whitespace-nowrap text-center">
              {d.tick}
            </span>
          ))}
        </div>
        {current && active !== null ? (
          <ChartTooltip
            leftPercent={((active + 0.5) / data.length) * 100}
            title={current.title}
            lines={lines(current)}
          />
        ) : null}
      </div>
    </div>
  );
}

function Column(props: {
  datum: MultiDatum;
  series: readonly MultiSeries[];
  mode: Mode;
  top: number;
  highlight: boolean;
}) {
  const { datum, series, mode, top } = props;
  const total = sumOf(datum);
  const dim = props.highlight ? '' : 'opacity-90';
  if (mode === 'group') {
    return (
      <div className="flex h-full w-full items-end justify-center gap-[2px]">
        {series.map((s) => {
          const v = datum.values[s.id];
          return (
            <span
              key={s.id}
              aria-hidden="true"
              className={cn('block w-full max-w-5 rounded-t-[3px]', dim, v === null && 'invisible')}
              style={{ height: `${((v ?? 0) / top) * 100}%`, background: s.color }}
            />
          );
        })}
      </div>
    );
  }
  const scale = mode === 'percent' ? (total > 0 ? 100 / total : 0) : 1;
  const height = mode === 'percent' ? (total > 0 ? 100 : 0) : (total / top) * 100;
  if (height === 0) return <span aria-hidden="true" className="block h-0.5 w-full bg-stone-200" />;
  return (
    <div
      aria-hidden="true"
      className={cn('flex w-full flex-col-reverse overflow-hidden rounded-t-[4px]', dim)}
      style={{ height: `${height}%` }}
    >
      {series.map((s) => {
        const v = (datum.values[s.id] ?? 0) * scale;
        const part = mode === 'percent' ? v : total > 0 ? (v / total) * 100 : 0;
        return part > 0 ? (
          <span
            key={s.id}
            className="block w-full border-t-2 border-white first:border-t-0"
            style={{ height: `${part}%`, background: s.color }}
          />
        ) : null;
      })}
    </div>
  );
}
