/** Dưới 40% thì phần lớn người mở app thấy dòng tin cũ hoặc trống. */
export const FRESH_FEED_TARGET = 40;
/** Dưới số lượt mở app này tỉ lệ còn dao động mạnh. */
export const LOW_SAMPLE_SESSIONS = 50;

export type FreshFeedStatus = 'none' | 'below' | 'met';

export function freshFeedStatus(percent: number | null): FreshFeedStatus {
  if (percent === null) return 'none';
  return percent >= FRESH_FEED_TARGET ? 'met' : 'below';
}

const pct = (value: number) => value.toLocaleString('vi-VN', { maximumFractionDigits: 1 });

export function formatPercent(value: number | null): string {
  return value === null ? '—' : `${pct(value)}%`;
}

/** Điểm phần trăm; thiếu 1 trong 2 kỳ thì null. */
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

export function shortDay(day: string): string {
  const [, month, date] = day.split('-');
  return `${Number(date)}/${Number(month)}`;
}

/** `day` là YYYY-MM-DD theo giờ VN. */
export function longDay(day: string): string {
  const [year, month, date] = day.split('-').map(Number);
  const weekday = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, date ?? 1)).getUTCDay();
  return `${WEEKDAYS[weekday]}, ${date}/${month}/${year}`;
}

/** Tối đa `max` nhãn, luôn có ngày đầu và ngày cuối. */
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

/** Cột tối đa 24px, tối thiểu 2px, chừa khoảng trống trong dải. */
export function barLayout(count: number, width: number): { band: number; bar: number } {
  if (count <= 0 || width <= 0) return { band: 0, bar: 0 };
  const band = width / count;
  return { band, bar: Math.max(2, Math.min(24, band * 0.6, band - 2)) };
}
