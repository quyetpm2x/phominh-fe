// Ngày thiếu dữ liệu là null, không phải 0.
// Không import gì để node --test nạp trực tiếp được.
const DAY_MS = 86_400_000;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** `count` ngày gần nhất theo giờ VN, tính cả hôm nay, cũ trước. */
export function lastVnDays(count: number, now: Date = new Date()): string[] {
  const todayVn = new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
  const today = Date.parse(`${todayVn}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) =>
    new Date(today - (count - 1 - i) * DAY_MS).toISOString().slice(0, 10),
  );
}

export function fillDailySeries(
  points: readonly { day: string; percent: number | null }[],
  count: number,
  now: Date = new Date(),
): { day: string; percent: number | null }[] {
  const byDay = new Map(points.map((point) => [point.day.slice(0, 10), point.percent]));
  return lastVnDays(count, now).map((day) => ({ day, percent: byDay.get(day) ?? null }));
}

/** Ngày gần nhất có dữ liệu, dùng làm số tóm tắt; không có thì null. */
export function latestValue(points: readonly { percent: number | null }[]): number | null {
  for (let i = points.length - 1; i >= 0; i -= 1) {
    const value = points[i]?.percent;
    if (value !== null && value !== undefined) return value;
  }
  return null;
}
