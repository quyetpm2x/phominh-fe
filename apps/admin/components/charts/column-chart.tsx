'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { ChartTooltip, YGrid } from './chart-parts';

import { niceMax } from '@/lib/activity-trends-format';

export interface ColumnDatum {
  key: string | number;
  /** Nhãn dưới cột (để '' nếu bỏ bớt cho thưa). */
  tick: string;
  value: number;
  /** Dòng tiêu đề + các dòng chi tiết trong bong bóng rê chuột. */
  title: string;
  lines: string[];
}

// Biểu đồ cột 1 dãy số (1 màu rượu vang, không cần chú giải — tiêu đề khung đã gọi tên). Trục y tròn số đẹp, lưới nhạt;
// rê chuột / chạm vào cột hiện bong bóng chi tiết; cột cao nhất đậm hơn. Có bản đọc màn hình đủ số liệu.
export function ColumnChart({
  data,
  label,
  height = 'h-52',
}: {
  data: ColumnDatum[];
  label: string;
  height?: string;
}) {
  const [active, setActive] = React.useState<number | null>(null);
  const top = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const peak = data.reduce((best, d, i) => (d.value > (data[best]?.value ?? 0) ? i : best), -1);
  const current = active === null ? undefined : data[active];
  return (
    <div className="relative pl-9">
      <YGrid top={top} className={height} />
      <ul
        aria-label={label}
        className={cn('relative flex items-stretch gap-[3px]', height)}
        onMouseLeave={() => setActive(null)}
      >
        {data.map((d, i) => (
          <li
            key={d.key}
            className="flex h-full flex-1 cursor-default flex-col justify-end"
            onMouseEnter={() => setActive(i)}
            onClick={() => setActive(i)}
          >
            <span className="sr-only">{`${d.title}: ${d.lines.join(', ')}`}</span>
            <span
              aria-hidden="true"
              className={cn(
                'block w-full rounded-t-[4px] transition-colors',
                d.value === 0 && 'h-0.5 rounded-none bg-stone-200',
                d.value > 0 && (i === active || i === peak ? 'bg-[#881144]' : 'bg-[#C24366]'),
              )}
              style={d.value > 0 ? { height: `${(d.value / top) * 100}%` } : undefined}
            />
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="mt-1.5 flex gap-[3px] text-xs tabular-nums text-stone-600">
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
          lines={current.lines}
        />
      ) : null}
    </div>
  );
}
