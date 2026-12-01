import { percent } from '@/lib/growth-health-format';

export interface RateBar {
  label: string;
  rate: number | null;
  note?: string;
}

// Thanh ngang tỉ lệ 0–100% (1 màu, nhãn % ghi thẳng cạnh thanh): so nhanh vài tỉ lệ cùng mẫu số, vd các bước kích hoạt.
export function RateBars({ bars, label }: { bars: readonly RateBar[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-col gap-2.5">
      {bars.map((bar) => (
        <li key={bar.label}>
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="text-stone-700">{bar.label}</span>
            <span className="font-semibold tabular-nums text-stone-900">{percent(bar.rate)}</span>
          </div>
          <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-stone-100">
            <div
              className="h-full rounded-full bg-[#b5305a]"
              style={{ width: `${Math.min(100, (bar.rate ?? 0) * 100)}%` }}
            />
          </div>
          {bar.note ? <p className="mt-0.5 text-[11px] text-stone-500">{bar.note}</p> : null}
        </li>
      ))}
    </ul>
  );
}
