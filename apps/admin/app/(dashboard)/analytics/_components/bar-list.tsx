export interface BarListItem {
  label: string;
  /** Giá trị hiển thị bên phải (đã định dạng). */
  value: string;
  /** Tỉ lệ 0–1 để vẽ thanh (so với mục lớn nhất / bước đầu). */
  ratio: number;
  /** Dòng phụ dưới nhãn (vd "62% sang bước sau"). */
  note?: string;
}

const BAR = '#B5305A';

// Danh sách thanh ngang: nhãn trái, số phải, thanh mảnh bên dưới — chủ đề bài (G2), phễu (G3), cơ cấu chi phí (G8).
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
