// Định dạng cho "Chỉ số tăng trưởng" G11. Thuần, không import gì — test chạy thẳng bằng node --test.

export type GrowthUnit = 'week' | 'month';

/** Nhãn trục ngắn: tuần '23/11' (ngày thứ Hai), tháng 'T11' (kèm năm 'T1/26' ở tháng 1 hoặc mốc đầu). */
export function periodTick(key: string, unit: GrowthUnit, first = false): string {
  const [year, month, day] = key.split('-').map(Number);
  if (unit === 'week') return `${day}/${month}`;
  return first || month === 1 ? `T${month}/${String(year).slice(2)}` : `T${month}`;
}

/** Nhãn đầy đủ: 'Tuần 23/11 – 29/11/2026' hoặc 'Tháng 11/2026'. */
export function periodTitle(key: string, unit: GrowthUnit): string {
  const [year = 1970, month = 1, day = 1] = key.split('-').map(Number);
  if (unit === 'month') return `Tháng ${month}/${year}`;
  const end = new Date(Date.UTC(year, month - 1, day + 6));
  return `Tuần ${day}/${month} – ${end.getUTCDate()}/${end.getUTCMonth() + 1}/${end.getUTCFullYear()}`;
}

/** 0.4167 → '42%'; null → '—'. */
export const percent = (rate: number | null) =>
  rate === null ? '—' : `${Math.round(rate * 100)}%`;

/**
 * Tỉ lệ quay lại ở kỳ thứ k, gộp mọi đợt đã đi hết kỳ đó (bỏ ô rơi vào kỳ đang chạy vì chưa trọn): tổng người quay lại /
 * tổng số người của các đợt đó. Chưa đợt nào đủ → null.
 */
export function pooledRate(
  cohorts: readonly { size: number; users: readonly (number | null)[] }[],
  k: number,
): number | null {
  let users = 0;
  let size = 0;
  cohorts.forEach((c, i) => {
    const value = c.users[k];
    if (value === null || value === undefined || i + k >= cohorts.length - 1) return;
    users += value;
    size += c.size;
  });
  return size > 0 ? users / size : null;
}

/** Bậc màu ô bảng giữ chân 0–5 (0 = không ai, 5 = từ 60%). */
export function heatLevel(rate: number | null): number {
  if (rate === null || rate <= 0) return 0;
  const steps = [0.1, 0.25, 0.4, 0.6];
  return 1 + steps.filter((s) => rate >= s).length;
}

/** % người (trong biểu đồ số ngày mở app, cột i = i + 1 ngày) có từ `min` ngày trở lên; không ai → null. */
export function shareAtLeast(histogram: readonly number[], min: number): number | null {
  const total = histogram.reduce((sum, n) => sum + n, 0);
  if (total === 0) return null;
  return histogram.slice(min - 1).reduce((sum, n) => sum + n, 0) / total;
}

/** Gộp tỉ lệ các đợt theo số người đủ điều kiện (đợt lớn nặng hơn); không ai đủ → null. */
export function pooledShare(
  rows: readonly { eligible: number; rate: number | null }[],
): number | null {
  let part = 0;
  let whole = 0;
  for (const row of rows) {
    if (row.rate === null || row.eligible === 0) continue;
    part += row.rate * row.eligible;
    whole += row.eligible;
  }
  return whole > 0 ? part / whole : null;
}

/** Khoảng thời gian gọn từ số phút: '45 phút', '2,5 giờ', '3 ngày'. */
export function durationText(minutes: number | null): string {
  if (minutes === null) return '—';
  if (minutes < 60) return `${Math.round(minutes)} phút`;
  const hours = minutes / 60;
  if (hours < 48) return `${(Math.round(hours * 10) / 10).toLocaleString('vi-VN')} giờ`;
  return `${Math.round(hours / 24)} ngày`;
}
