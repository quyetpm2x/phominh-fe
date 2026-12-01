// Mốc ngày/tháng theo giờ VN (UTC+7) gửi lên backend dạng ISO UTC.
// Không import gì để node --test nạp trực tiếp được.
export type RangeMode = 'day' | 'month';

const VN_OFFSET = '+07:00';

export function todayValue(mode: RangeMode, now: Date = new Date()): string {
  const vn = new Date(now.getTime() + 7 * 60 * 60 * 1000).toISOString();
  return mode === 'day' ? vn.slice(0, 10) : vn.slice(0, 7);
}

const VALUE_PATTERN: Record<RangeMode, RegExp> = {
  day: /^\d{4}-\d{2}-\d{2}$/,
  month: /^\d{4}-\d{2}$/,
};

/** Ô ngày bị xoá trắng thì lấy hôm nay/tháng này, tránh Invalid Date làm vỡ trang. */
export function computeRange(mode: RangeMode, raw: string): { dateFrom: string; dateTo: string } {
  const value = VALUE_PATTERN[mode].test(raw) ? raw : todayValue(mode);
  if (mode === 'day') {
    const from = new Date(`${value}T00:00:00${VN_OFFSET}`);
    const to = new Date(from.getTime() + 24 * 60 * 60 * 1000);
    return { dateFrom: from.toISOString(), dateTo: to.toISOString() };
  }
  const [year = 1970, month = 1] = value.split('-').map(Number);
  const pad = (n: number) => String(n).padStart(2, '0');
  const next = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };
  const from = new Date(`${year}-${pad(month)}-01T00:00:00${VN_OFFSET}`);
  const to = new Date(`${next.y}-${pad(next.m)}-01T00:00:00${VN_OFFSET}`);
  return { dateFrom: from.toISOString(), dateTo: to.toISOString() };
}
