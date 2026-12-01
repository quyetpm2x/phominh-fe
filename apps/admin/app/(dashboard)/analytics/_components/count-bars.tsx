'use client';

import * as React from 'react';

import { columnPath } from './daily-bars';

import { useElementWidth } from '@/hooks/useElementWidth';
import { compactNumber, niceTicks, type DailyCount } from '@/lib/count-chart';
import { barLayout, longDay, shortDay, tickIndexes } from '@/lib/fresh-feed';

const LEFT = 48;
const BOTTOM = 26;
const TOP = 10;
/** Cùng sắc cột với DailyBars (#B5305A); cột đang rê đậm hơn (#881144). */
const BAR = '#B5305A';
const BAR_ACTIVE = '#881144';

// Cột SỐ LƯỢNG theo ngày (G10): trục tung tự co theo số lớn nhất (vạch chia tròn), nhãn trục gọn (1,2 N · 3 Tr). Ngày 0
// chỉ có vệt xám ở đáy. Rê chuột / Tab tới cột để xem bong bóng số đầy đủ.
export function CountBars({
  days,
  label,
  format,
  height = 200,
}: {
  days: DailyCount[];
  label: string;
  /** Số đầy đủ trong bong bóng, vd "1.234 bài" / "3.000.000₫". */
  format: (value: number) => string;
  height?: number;
}) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const [active, setActive] = React.useState<number | null>(null);
  const plotWidth = Math.max(0, width - LEFT);
  const plotHeight = height - TOP - BOTTOM;
  const ticks = niceTicks(Math.max(0, ...days.map((day) => day.value)));
  const top = ticks[ticks.length - 1] ?? 1;
  const y = (value: number) => TOP + plotHeight - (value / top) * plotHeight;
  const { band, bar } = barLayout(days.length, plotWidth);
  const labels = new Set(tickIndexes(days.length, Math.max(2, Math.floor(plotWidth / 56))));
  const current = active === null ? null : days[active];
  return (
    <div ref={ref} className="relative" onPointerLeave={() => setActive(null)}>
      {width > 0 ? (
        <svg width={width} height={height} role="group" aria-label={label}>
          <YAxis ticks={ticks} width={width} y={y} />
          {days.map((day, index) => (
            <CountBar
              key={day.day}
              day={day}
              x={LEFT + index * band}
              band={band}
              bar={bar}
              y={y}
              active={active === index}
              showLabel={labels.has(index)}
              format={format}
              onActivate={() => setActive(index)}
              onDeactivate={() => setActive(null)}
            />
          ))}
        </svg>
      ) : (
        <div style={{ height }} />
      )}
      {current && active !== null ? (
        <CountTooltip
          day={current}
          format={format}
          left={Math.min(Math.max(LEFT + (active + 0.5) * band, 80), width - 80)}
        />
      ) : null}
    </div>
  );
}

function YAxis({
  ticks,
  width,
  y,
}: {
  ticks: number[];
  width: number;
  y: (value: number) => number;
}) {
  return (
    <g aria-hidden="true">
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={LEFT} x2={width} y1={y(tick)} y2={y(tick)} stroke="#E7E0E2" strokeWidth={1} />
          <text
            x={LEFT - 8}
            y={y(tick)}
            textAnchor="end"
            dominantBaseline="middle"
            className="fill-stone-600 text-[11px] tabular-nums"
          >
            {compactNumber(tick)}
          </text>
        </g>
      ))}
    </g>
  );
}

function CountBar(props: {
  day: DailyCount;
  x: number;
  band: number;
  bar: number;
  y: (value: number) => number;
  active: boolean;
  showLabel: boolean;
  format: (value: number) => string;
  onActivate: () => void;
  onDeactivate: () => void;
}) {
  const { day, x, band, bar, y } = props;
  const left = x + (band - bar) / 2;
  const base = y(0);
  return (
    <g
      tabIndex={0}
      role="img"
      aria-label={`${longDay(day.day)}: ${props.format(day.value)}`}
      onPointerEnter={props.onActivate}
      onFocus={props.onActivate}
      onBlur={props.onDeactivate}
      className="focus:outline-none [&:focus-visible>rect:first-child]:fill-[#FCE8ED]"
    >
      {/* Vùng bắt chuột = cả dải của ngày, lớn hơn cột. */}
      <rect x={x} y={TOP} width={band} height={base - TOP} fill="transparent" />
      {day.value > 0 ? (
        <path
          d={columnPath(left, base, bar, Math.max(2, base - y(day.value)))}
          fill={props.active ? BAR_ACTIVE : BAR}
        />
      ) : (
        <rect x={left} y={base - 2} width={bar} height={2} fill="#E2D9DC" />
      )}
      {props.showLabel ? (
        <text
          x={x + band / 2}
          y={base + 17}
          textAnchor="middle"
          className="fill-stone-600 text-[11px] tabular-nums"
        >
          {shortDay(day.day)}
        </text>
      ) : null}
    </g>
  );
}

function CountTooltip(props: { day: DailyCount; format: (value: number) => string; left: number }) {
  return (
    <div
      role="presentation"
      className="pointer-events-none absolute top-0 w-40 -translate-x-1/2 rounded-lg border border-stone-200 bg-white px-3 py-2 shadow-[0_4px_16px_rgba(36,5,15,0.12)]"
      style={{ left: props.left }}
    >
      <div className="text-base font-semibold tabular-nums text-stone-900">
        {props.format(props.day.value)}
      </div>
      <div className="mt-0.5 text-xs text-stone-600">{longDay(props.day.day)}</div>
    </div>
  );
}
