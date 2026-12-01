// Không import gì để node --test nạp trực tiếp được.

const VN_OFFSET_MS = 7 * 3_600_000;

const vnIso = (now: Date) => new Date(now.getTime() + VN_OFFSET_MS).toISOString();

/** `count` tháng gần nhất theo giờ VN, mới trước. */
export function recentMonths(count: number, now: Date = new Date()) {
  const iso = vnIso(now);
  let year = Number(iso.slice(0, 4));
  let month = Number(iso.slice(5, 7));
  const result: { value: string; label: string }[] = [];
  for (let i = 0; i < count; i += 1) {
    result.push({
      value: `${year}-${String(month).padStart(2, '0')}`,
      label: `Tháng ${month}/${year}`,
    });
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }
  return result;
}

/** Năm hiện tại (giờ VN) và `count - 1` năm trước, mới trước. */
export function recentYears(count: number, now: Date = new Date()): number[] {
  const year = Number(vnIso(now).slice(0, 4));
  return Array.from({ length: count }, (_, i) => year - i);
}

/** Làm tròn lên số đẹp (1, 2, 2.5, 5 × 10^n) để vạch lưới dễ đọc. */
export function niceMax(value: number): number {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * power >= value) ?? 10;
  return step * power;
}

/** Phần tử lớn nhất (đầu tiên nếu hoà); mảng rỗng hoặc toàn 0 thì undefined. */
export function peakOf<T>(items: readonly T[], value: (item: T) => number): T | undefined {
  let best: T | undefined;
  for (const item of items)
    if (value(item) > 0 && (!best || value(item) > value(best))) best = item;
  return best;
}

/** 1 chữ số thập phân; mảng rỗng thì 0. */
export function averageOf<T>(items: readonly T[], value: (item: T) => number): number {
  if (!items.length) return 0;
  return Math.round((items.reduce((sum, item) => sum + value(item), 0) / items.length) * 10) / 10;
}

export const MONTH_SHORT = [
  'T1',
  'T2',
  'T3',
  'T4',
  'T5',
  'T6',
  'T7',
  'T8',
  'T9',
  'T10',
  'T11',
  'T12',
];

/** Khoảng thời gian riêng của biểu đồ tăng trưởng ('' = theo kỳ chung). */
export const GROWTH_RANGES = [
  { value: '', label: 'Theo kỳ đang xem' },
  { value: '30d', label: '30 ngày' },
  { value: '90d', label: '90 ngày' },
  { value: '6m', label: '6 tháng (theo tháng)' },
  { value: '12m', label: '12 tháng (theo tháng)' },
];

/** Nhãn trục 'T5'; mốc đầu hoặc tháng 1 kèm năm: 'T1/26'. */
export function monthTick(key: string, first = false) {
  const [year, month] = key.split('-').map(Number);
  return first || month === 1 ? `T${month}/${String(year).slice(2)}` : `T${month}`;
}

export function monthTitle(key: string) {
  const [year, month] = key.split('-').map(Number);
  return `Tháng ${month}/${year}`;
}
