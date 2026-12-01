import { cn } from '@pho-minh/ui';

const num = (value: number) => value.toLocaleString('vi-VN');

/** 3 vạch lưới nhạt (đáy, giữa, đỉnh) + nhãn số bên trái — nằm dưới vùng vẽ, cùng chiều cao. Cả hàng (nhãn + vạch)
 * canh giữa đúng mốc, để vạch trùng toạ độ của điểm / đỉnh cột. */
export function YGrid({
  top,
  bottom = 0,
  className,
  unit = '',
}: {
  top: number;
  bottom?: number;
  className: string;
  /** Hậu tố nhãn trục, vd '%'. */
  unit?: string;
}) {
  const marks = [top, (top + bottom) / 2, bottom];
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-x-0 top-0', className)}
    >
      {marks.map((mark, i) => (
        <div
          key={mark}
          className="absolute inset-x-0 flex -translate-y-1/2 items-center"
          style={{ top: `${(i / (marks.length - 1)) * 100}%` }}
        >
          <span className="w-9 pr-2 text-right text-[11px] tabular-nums text-stone-600">
            {num(Math.round(mark * 10) / 10)}
            {unit}
          </span>
          <span
            className={cn(
              'flex-1 border-t',
              i === marks.length - 1 ? 'border-stone-300' : 'border-dashed border-stone-200',
            )}
          />
        </div>
      ))}
    </div>
  );
}

/** Bong bóng chi tiết phía trên vùng vẽ, canh theo cột / điểm đang rê; kẹp trong khung để không tràn mép. */
export function ChartTooltip({
  leftPercent,
  title,
  lines,
}: {
  leftPercent: number;
  title: string;
  lines: string[];
}) {
  const clamped = Math.min(88, Math.max(12, leftPercent));
  return (
    <div
      role="status"
      className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs shadow-md"
      style={{ left: `calc(2.25rem + (100% - 2.25rem) * ${clamped / 100})` }}
    >
      <div className="font-semibold text-stone-900">{title}</div>
      {lines.map((line) => (
        <div key={line} className="tabular-nums text-stone-700">
          {line}
        </div>
      ))}
    </div>
  );
}

/** Chú giải cho biểu đồ ≥ 2 chuỗi: ô màu + tên, đặt trên vùng vẽ. */
export function ChartLegend({
  series,
}: {
  series: readonly { id: string; label: string; color: string }[];
}) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-700">
      {series.map((s) => (
        <li key={s.id} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-sm"
            style={{ background: s.color }}
          />
          {s.label}
        </li>
      ))}
    </ul>
  );
}
