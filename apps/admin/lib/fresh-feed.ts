// Logic thuần của trang G1 (Tỉ lệ thấy bài mới). Test: fresh-feed.test.mjs.

/** Ngưỡng "đạt": từ 40% lượt mở app thấy bài mới trở lên (dưới mức này phần lớn người mở app thấy dòng tin cũ / trống). */
export const FRESH_FEED_TARGET = 40;
/** Dưới số lượt mở app này thì tỉ lệ còn dao động mạnh — hiện cảnh báo ít dữ liệu. */
export const LOW_SAMPLE_SESSIONS = 50;

export type FreshFeedStatus = 'none' | 'below' | 'met';

export function freshFeedStatus(percent: number | null): FreshFeedStatus {
  if (percent === null) return 'none';
  return percent >= FRESH_FEED_TARGET ? 'met' : 'below';
}

const pct = (value: number) => value.toLocaleString('vi-VN', { maximumFractionDigits: 1 });

/** "14,1%" kiểu Việt; null → "—". */
export function formatPercent(value: number | null): string {
  return value === null ? '—' : `${pct(value)}%`;
}

/** Chênh lệch so với kỳ trước, tính bằng điểm phần trăm. Thiếu 1 trong 2 kỳ → null. */
export function percentDelta(
  current: number | null,
  previous: number | null,
): { text: string; direction: 'up' | 'down' | 'flat' } | null {
  if (current === null || previous === null) return null;
  const diff = Math.round((current - previous) * 10) / 10;
  if (diff === 0) return { text: 'Không đổi', direction: 'flat' };
  return {
    text: `${diff > 0 ? '+' : '−'}${pct(Math.abs(diff))} điểm`,
    direction: diff > 0 ? 'up' : 'down',
  };
}

const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/** "27/11" cho trục ngang. */
export function shortDay(day: string): string {
  const [, month, date] = day.split('-');
  return `${Number(date)}/${Number(month)}`;
}

/** "Thứ Sáu, 27/11/2026" cho bong bóng / bảng. `day` là ngày giờ VN dạng YYYY-MM-DD. */
export function longDay(day: string): string {
  const [year, month, date] = day.split('-').map(Number);
  const weekday = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, date ?? 1)).getUTCDay();
  return `${WEEKDAYS[weekday]}, ${date}/${month}/${year}`;
}

/** Chỉ số các ngày được ghi nhãn trục ngang: tối đa `max` nhãn, luôn có ngày đầu và ngày cuối. */
export function tickIndexes(count: number, max = 8): number[] {
  if (count <= 0) return [];
  if (count <= max) return Array.from({ length: count }, (_, i) => i);
  const step = Math.ceil((count - 1) / (max - 1));
  const ticks: number[] = [];
  for (let i = 0; i < count - 1; i += step) ticks.push(i);
  if (count - 1 - (ticks[ticks.length - 1] ?? 0) < step / 2) ticks.pop();
  ticks.push(count - 1);
  return ticks;
}

/** Bố cục cột: mỗi ngày 1 dải, cột ≤ 24px và chừa khoảng trống (không lấp kín dải), tối thiểu 2px. */
export function barLayout(count: number, width: number): { band: number; bar: number } {
  if (count <= 0 || width <= 0) return { band: 0, bar: 0 };
  const band = width / count;
  return { band, bar: Math.max(2, Math.min(24, band * 0.6, band - 2)) };
}
