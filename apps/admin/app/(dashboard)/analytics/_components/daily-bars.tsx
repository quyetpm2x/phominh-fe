'use client';

import * as React from 'react';

import { useElementWidth } from '@/hooks/useElementWidth';
import { barLayout, formatPercent, longDay, shortDay, tickIndexes } from '@/lib/fresh-feed';

export interface DailyBar {
  /** Ngày giờ VN, YYYY-MM-DD. */
  day: string;
  /** null = ngày không có dữ liệu (không phải 0%). */
  percent: number | null;
  /** Dòng phụ trong bong bóng, vd "3 / 9 lượt mở app". */
  detail?: string;
}

const DEFAULT_HEIGHT = 240;
const LEFT = 40;
const BOTTOM = 26;
const TOP = 8;
const Y_TICKS = [0, 25, 50, 75, 100];
/** Sắc rượu vang dành cho biểu đồ (#B5305A) — qua kiểm tra độ sáng + tương phản; cột đang rê đậm hơn (#881144). */
const BAR = '#B5305A';
const BAR_ACTIVE = '#881144';

// Cột % theo ngày dùng chung cho các tab thống kê: trục tung cố định 0–100%, vạch mục tiêu (nếu có). Ngày không có dữ
// liệu chỉ có vệt xám ở đáy (không phải 0%). Rê chuột / Tab tới cột để xem bong bóng số liệu.
export function DailyBars({
  days,
  label,
  target,
  height = DEFAULT_HEIGHT,
  emptyText = 'Không có dữ liệu',
}: {
  days: DailyBar[];
  label: string;
  target?: number;
  height?: number;
  emptyText?: string;
}) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const [active, setActive] = React.useState<number | null>(null);
  const plotWidth = Math.max(0, width - LEFT);
  const plotHeight = height - TOP - BOTTOM;
  const { band, bar } = barLayout(days.length, plotWidth);
  const y = (percent: number) => TOP + plotHeight - (percent / 100) * plotHeight;
  const ticks = new Set(tickIndexes(days.length, Math.max(2, Math.floor(plotWidth / 56))));
  const current = active === null ? null : days[active];

  return (
    <div ref={ref} className="relative" onPointerLeave={() => setActive(null)}>
      {width > 0 ? (
        <svg width={width} height={height} role="group" aria-label={label}>
          <Grid width={width} y={y} />
          {days.map((day, index) => (
            <Bar
              key={day.day}
              day={day}
              x={LEFT + index * band}
              band={band}
              bar={bar}
              y={y}
              active={active === index}
              label={ticks.has(index) ? shortDay(day.day) : null}
              emptyText={emptyText}
              onActivate={() => setActive(index)}
              onDeactivate={() => setActive(null)}
            />
          ))}
          {target === undefined ? null : <TargetLine width={width} y={y(target)} value={target} />}
        </svg>
      ) : (
        <div style={{ height }} />
      )}
      {current && active !== null ? (
        <Tooltip
          day={current}
          emptyText={emptyText}
          left={LEFT + (active + 0.5) * band}
          width={width}
        />
      ) : null}
    </div>
  );
}

function Grid({ width, y }: { width: number; y: (percent: number) => number }) {
  return (
    <g aria-hidden="true">
      {Y_TICKS.map((tick) => (
        <g key={tick}>
          <line x1={LEFT} x2={width} y1={y(tick)} y2={y(tick)} stroke="#E7E0E2" strokeWidth={1} />
          <text
            x={LEFT - 8}
            y={y(tick)}
            textAnchor="end"
            dominantBaseline="middle"
            className="fill-stone-600 text-[11px] tabular-nums"
          >
            {tick}%
          </text>
        </g>
      ))}
    </g>
  );
}

function TargetLine({ width, y, value }: { width: number; y: number; value: number }) {
  return (
    <g aria-hidden="true" pointerEvents="none">
      <line x1={LEFT} x2={width} y1={y} y2={y} stroke="#4A0A1E" strokeWidth={1} />
      <text
        x={width}
        y={y - 5}
        textAnchor="end"
        className="fill-stone-800 text-[11px] font-semibold"
      >
        Mục tiêu {value}%
      </text>
    </g>
  );
}

function Bar(props: {
  day: DailyBar;
  emptyText: string;
  x: number;
  band: number;
  bar: number;
  y: (percent: number) => number;
  active: boolean;
  label: string | null;
  onActivate: () => void;
  onDeactivate: () => void;
}) {
  const { day, x, band, bar, y } = props;
  const left = x + (band - bar) / 2;
  const base = y(0);
  const summary =
    day.percent === null
      ? `${longDay(day.day)}: ${props.emptyText.toLowerCase()}`
      : `${longDay(day.day)}: ${formatPercent(day.percent)}${day.detail ? `, ${day.detail}` : ''}`;
  return (
    <g
      tabIndex={0}
      role="img"
      aria-label={summary}
      onPointerEnter={props.onActivate}
      onFocus={props.onActivate}
      onBlur={props.onDeactivate}
      className="focus:outline-none [&:focus-visible>rect:first-child]:fill-[#FCE8ED]"
    >
      {/* Vùng bắt chuột = cả dải của ngày, lớn hơn cột. */}
      <rect x={x} y={TOP} width={band} height={base - TOP} fill="transparent" />
      {day.percent === null ? (
        <rect x={left} y={base - 2} width={bar} height={2} fill="#D6CDD0" />
      ) : (
        <path
          d={columnPath(left, base, bar, base - y(day.percent))}
          fill={props.active ? BAR_ACTIVE : BAR}
        />
      )}
      {props.label ? (
        <text
          x={x + band / 2}
          y={base + 17}
          textAnchor="middle"
          className="fill-stone-600 text-[11px] tabular-nums"
        >
          {props.label}
        </text>
      ) : null}
    </g>
  );
}

/** Cột bo 4px ở đầu (phía giá trị), vuông ở đáy. */
export function columnPath(x: number, base: number, width: number, height: number): string {
  if (height <= 0) return '';
  const r = Math.min(4, width / 2, height);
  const top = base - height;
  return `M${x} ${base}V${top + r}Q${x} ${top} ${x + r} ${top}H${x + width - r}Q${x + width} ${top} ${x + width} ${top + r}V${base}Z`;
}

function Tooltip(props: { day: DailyBar; emptyText: string; left: number; width: number }) {
  const { day, left, width } = props;
  const clamped = Math.min(Math.max(left, 90), width - 90);
  return (
    <div
      role="presentation"
      className="pointer-events-none absolute top-0 w-44 -translate-x-1/2 rounded-lg border border-stone-200 bg-white px-3 py-2 shadow-[0_4px_16px_rgba(36,5,15,0.12)]"
      style={{ left: clamped }}
    >
      <div className="text-base font-semibold text-stone-900">
        {day.percent === null ? props.emptyText : formatPercent(day.percent)}
      </div>
      {day.percent === null || !day.detail ? null : (
        <div className="text-xs tabular-nums text-stone-700">{day.detail}</div>
      )}
      <div className="mt-0.5 text-xs text-stone-600">{longDay(day.day)}</div>
    </div>
  );
}
