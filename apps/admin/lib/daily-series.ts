// Chuỗi theo ngày cho biểu đồ thống kê: đủ từng ngày giờ VN, ngày thiếu dữ liệu là null (không phải 0).
// Thuần, không import gì — test chạy thẳng bằng node --test.
const DAY_MS = 86_400_000;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** `count` ngày giờ VN gần nhất tính cả hôm nay (cũ → mới), dạng YYYY-MM-DD. */
export function lastVnDays(count: number, now: Date = new Date()): string[] {
  const todayVn = new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
  const today = Date.parse(`${todayVn}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) =>
    new Date(today - (count - 1 - i) * DAY_MS).toISOString().slice(0, 10),
  );
}

/** Gắn giá trị theo ngày vào đủ `count` ngày gần nhất; ngày không có điểm → percent null. */
export function fillDailySeries(
  points: readonly { day: string; percent: number | null }[],
  count: number,
  now: Date = new Date(),
): { day: string; percent: number | null }[] {
  const byDay = new Map(points.map((point) => [point.day.slice(0, 10), point.percent]));
  return lastVnDays(count, now).map((day) => ({ day, percent: byDay.get(day) ?? null }));
}

/** Giá trị của ngày gần nhất có dữ liệu (để làm số tóm tắt), không có thì null. */
export function latestValue(points: readonly { percent: number | null }[]): number | null {
  for (let i = points.length - 1; i >= 0; i -= 1) {
    const value = points[i]?.percent;
    if (value !== null && value !== undefined) return value;
  }
  return null;
}
