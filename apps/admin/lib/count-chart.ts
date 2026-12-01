// Hàm thuần cho biểu đồ cột SỐ LƯỢNG theo ngày (G10): điền đủ ngày, vạch chia trục "đẹp", rút gọn số trên trục.
import { lastVnDays } from './daily-series.ts';

export interface DailyCount {
  /** YYYY-MM-DD giờ Việt Nam. */
  day: string;
  value: number;
}

/** Đủ `count` ngày gần nhất; ngày không có dòng nào = 0 (đếm thì không có = không ai làm, khác chỉ số % là "chưa có số"). */
export function fillDailyCounts(
  points: readonly DailyCount[],
  count: number,
  now: Date = new Date(),
): DailyCount[] {
  const byDay = new Map(points.map((point) => [point.day.slice(0, 10), point.value]));
  return lastVnDays(count, now).map((day) => ({ day, value: byDay.get(day) ?? 0 }));
}

/** 4–5 vạch chia tròn số từ 0 tới ≥ max (bước 1 / 2 / 2,5 / 5 × 10ⁿ). max = 0 → [0, 1]. */
export function niceTicks(max: number, target = 4): number[] {
  if (!(max > 0)) return [0, 1];
  const raw = max / target;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? 10 * power;
  const top = Math.ceil(max / step) * step;
  return Array.from(
    { length: Math.round(top / step) + 1 },
    (_, i) => Math.round(i * step * 1e6) / 1e6,
  );
}

/** Số gọn cho trục: 950 · 1,2 N · 3,5 Tr · 2 Tỷ. */
export function compactNumber(value: number): string {
  const units: [number, string][] = [
    [1e9, ' Tỷ'],
    [1e6, ' Tr'],
    [1e3, ' N'],
  ];
  for (const [size, unit] of units) {
    if (Math.abs(value) >= size) {
      return `${(Math.round((value / size) * 10) / 10).toLocaleString('vi-VN')}${unit}`;
    }
  }
  return value.toLocaleString('vi-VN');
}

export function sumCounts(points: readonly DailyCount[]): number {
  return points.reduce((total, point) => total + point.value, 0);
}
