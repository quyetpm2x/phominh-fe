import { WINE_HEX } from '@/lib/chart-palette';

export interface BarListItem {
  label: string;
  value: string;
  /** 0..1, so với mục lớn nhất hoặc bước đầu. */
  ratio: number;
  note?: string;
}

const BAR = WINE_HEX.raspberry;

export function BarList({ items, empty }: { items: BarListItem[]; empty: string }) {
  if (items.length === 0) return <p className="text-sm text-stone-600">{empty}</p>;
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-stone-800">{item.label}</span>
            <span className="shrink-0 font-semibold tabular-nums text-stone-900">{item.value}</span>
          </div>
          <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.max(0, Math.min(1, item.ratio)) * 100}%`, background: BAR }}
            />
          </div>
          {item.note ? <div className="mt-1 text-xs text-stone-600">{item.note}</div> : null}
        </li>
      ))}
    </ul>
  );
}
