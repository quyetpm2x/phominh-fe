'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { ChartTooltip, YGrid } from './chart-parts';
import type { ColumnDatum } from './column-chart';

import { niceMax } from '@/lib/activity-trends-format';

export interface LineSync {
  active: number | null;
  onActive: (index: number | null) => void;
}

// Biểu đồ đường 1 dãy số theo thời gian (đường 2px + vùng tô nhạt cùng màu), trục y tròn số đẹp. Rê chuột / chạm ở bất
// kỳ đâu trong vùng vẽ: vạch dọc + chấm tại điểm gần nhất + bong bóng chi tiết. Đường vẽ bằng SVG co giãn theo khung
// (nét giữ 2px nhờ non-scaling-stroke); chữ, chấm, vạch là HTML nên không bị méo.
export function LineChart({
  data,
  label,
  height = 'h-52',
  baseline = 'zero',
  integer = false,
  sync,
}: {
  data: ColumnDatum[];
  label: string;
  height?: string;
  /** 'fit' = trục y bắt đầu gần giá trị nhỏ nhất (cho số cộng dồn lớn, đổi ít). */
  baseline?: 'zero' | 'fit';
  /** Số đếm (người, phiên): đỉnh trục chẵn để mốc giữa là số nguyên (5 → 6), không hiện "2,5". */
  integer?: boolean;
  /** Hover do khung ngoài giữ (nhiều biểu đồ chung 1 vạch dọc + 1 bong bóng): ở đây chỉ vẽ chấm. */
  sync?: LineSync;
}) {
  const [own, setOwn] = React.useState<number | null>(null);
  const active = sync ? sync.active : own;
  const setActive = sync ? sync.onActive : setOwn;
  const values = data.map((d) => d.value);
  const { top, bottom } = axisRange(values, baseline, integer);
  const span = Math.max(1, top - bottom);
  const x = (i: number) => ((i + 0.5) / Math.max(1, data.length)) * 100;
  const y = (v: number) => 100 - ((v - bottom) / span) * 100;
  const points = data.map((d, i) => `${x(i)},${y(d.value)}`).join(' ');
  const current = active === null ? undefined : data[active];
  return (
    <div className="relative pl-9">
      <YGrid top={top} bottom={bottom} className={height} />
      <div className={cn('relative', height)} onMouseLeave={sync ? undefined : () => setOwn(null)}>
        <LinePath points={points} first={x(0)} last={x(data.length - 1)} area={data.length > 1} />
        {current && active !== null ? (
          <Crosshair x={x(active)} y={y(current.value)} line={!sync} />
        ) : null}
        <ul aria-label={label} className="absolute inset-0 flex">
          {data.map((d, i) => (
            <li
              key={d.key}
              className="h-full flex-1"
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <span className="sr-only">{`${d.title}: ${d.lines.join(', ')}`}</span>
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className="mt-1.5 flex text-xs tabular-nums text-stone-600">
        {data.map((d) => (
          <span key={d.key} className="flex-1 whitespace-nowrap text-center">
            {d.tick}
          </span>
        ))}
      </div>
      {current && active !== null && !sync ? (
        <ChartTooltip leftPercent={x(active)} title={current.title} lines={current.lines} />
      ) : null}
    </div>
  );
}

/**
 * Khoảng trục y. 'zero': từ 0 tới số đẹp; số đếm thì đỉnh chẵn để mốc giữa nguyên. 'fit': ôm sát dải số (cộng dồn hàng
 * nghìn, mỗi ngày đổi vài chục) để thấy được độ dốc.
 */
function axisRange(values: number[], baseline: 'zero' | 'fit', integer: boolean) {
  const max = Math.max(0, ...values);
  if (baseline === 'fit')
    return {
      top: Math.max(1, Math.ceil(max * 1.02)),
      bottom: Math.max(0, Math.floor(Math.min(...values) * 0.98)),
    };
  const nice = niceMax(max);
  return { top: integer && nice % 2 !== 0 ? Math.ceil(nice) + 1 : nice, bottom: 0 };
}

/** Đường 2px + vùng tô nhạt dần xuống đáy, trong hệ toạ độ 0–100 co giãn theo khung. */
function LinePath(props: { points: string; first: number; last: number; area: boolean }) {
  const fillId = React.useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#881144" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#881144" stopOpacity="0" />
        </linearGradient>
      </defs>
      {props.area ? (
        <polygon
          points={`${props.first},100 ${props.points} ${props.last},100`}
          fill={`url(#${fillId})`}
        />
      ) : null}
      <polyline
        points={props.points}
        fill="none"
        stroke="#881144"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Vạch dọc (bỏ khi khung ngoài vẽ vạch chung) + chấm tại điểm đang rê (toạ độ %). */
function Crosshair({ x, y, line }: { x: number; y: number; line: boolean }) {
  return (
    <>
      {line ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 w-px bg-stone-300"
          style={{ left: `${x}%` }}
        />
      ) : null}
      <span
        aria-hidden="true"
        className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#881144] shadow"
        style={{ left: `${x}%`, top: `${y}%` }}
      />
    </>
  );
}
