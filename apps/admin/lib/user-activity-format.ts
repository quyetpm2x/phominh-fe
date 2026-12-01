// Không import gì để node --test nạp trực tiếp được.

const num = (value: number, digits = 0) =>
  value.toLocaleString('vi-VN', { maximumFractionDigits: digits });

export type DeltaTone = 'up' | 'down' | 'flat' | 'none';

/** Kỳ trước bằng 0 thì không so được (tone none). */
export function delta(current: number, previous: number): { text: string; tone: DeltaTone } {
  if (previous <= 0) return { text: current > 0 ? 'Kỳ trước chưa có' : '—', tone: 'none' };
  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent === 0) return { text: 'Không đổi', tone: 'flat' };
  return percent > 0
    ? { text: `+${num(percent)}%`, tone: 'up' }
    : { text: `−${num(Math.abs(percent))}%`, tone: 'down' };
}

export function durationLabel(minutes: number): string {
  if (minutes < 60) return `${num(minutes, 1)} phút`;
  return `${num(minutes / 60, 1)} giờ`;
}

export function percentOf(part: number, whole: number): string {
  return whole > 0 ? `${num(Math.round((part / whole) * 100))}%` : '—';
}

export const SESSION_LENGTH_LABEL: Record<string, string> = {
  lt1: 'Dưới 1 phút',
  '1to5': '1–5 phút',
  '5to15': '5–15 phút',
  '15to30': '15–30 phút',
  gte30: 'Từ 30 phút',
};

export const ACTIVE_DAYS_LABEL: Record<string, string> = {
  '1': '1 ngày',
  '2to3': '2–3 ngày',
  '4to7': '4–7 ngày',
  '8to14': '8–14 ngày',
  gte15: 'Từ 15 ngày',
};

export const PLATFORM_LABEL: Record<string, string> = {
  ios: 'iOS',
  android: 'Android',
  unknown: 'Không rõ (bản app cũ)',
};

export const WEEKDAY_SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

/** Mức 0..4 theo tỉ lệ so với ô cao nhất; ô có số luôn từ mức 1. */
export function heatLevel(count: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0 || max <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil((count / max) * 4))) as 1 | 2 | 3 | 4;
}

/**
 * Khoảng lượt của từng mức, khớp heatLevel: mức k gồm (k−1)/4·max < lượt ≤ k/4·max.
 * Mức không chứa số nguyên nào (max nhỏ) thì bỏ.
 */
/** Tối đa khoảng 5 ký tự để vừa 1 ô; số đầy đủ có trong bong bóng và bản đọc màn hình. */
export function cellNumber(value: number): string {
  const units: [number, string][] = [
    [1e6, 'Tr'],
    [1e3, 'N'],
  ];
  for (const [size, unit] of units) {
    if (value >= size) {
      const scaled = value / size;
      const rounded = scaled < 10 ? Math.floor(scaled * 10) / 10 : Math.floor(scaled);
      return `${rounded.toLocaleString('vi-VN')}${unit}`;
    }
  }
  return String(value);
}

export function heatLegend(max: number): { level: number; label: string }[] {
  const items = [{ level: 0, label: '0' }];
  for (let level = 1; level <= 4 && max > 0; level += 1) {
    const lo = Math.floor(((level - 1) * max) / 4) + 1;
    const hi = Math.floor((level * max) / 4);
    if (lo <= hi)
      items.push({
        level,
        label: lo === hi ? cellNumber(lo) : `${cellNumber(lo)}–${cellNumber(hi)}`,
      });
  }
  return items;
}
