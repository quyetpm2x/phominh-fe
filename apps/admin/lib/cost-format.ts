// Định dạng / dữ liệu cho tab Chi phí (G8). Thuần, không import gì — test chạy thẳng bằng node --test.

export interface CostEntry {
  sms: number;
  storage: number;
  maps: number;
}
export type CostFormValues = Record<keyof CostEntry, string>;

export const COST_FIELDS: readonly { key: keyof CostEntry; label: string; hint: string }[] = [
  { key: 'sms', label: 'SMS OTP', hint: 'Hoá đơn nhà mạng / dịch vụ SMS' },
  { key: 'storage', label: 'Lưu trữ ảnh (R2)', hint: 'Hoá đơn Cloudflare R2' },
  { key: 'maps', label: 'Bản đồ Goong', hint: 'Hoá đơn Goong Maps' },
];

/** Tỉ trọng để đọc: tổng 0 → "—", phần nhỏ hơn 1% nhưng khác 0 → "<1%" (không làm tròn thành 0%). */
export function shareLabel(part: number, total: number): string {
  if (total <= 0) return '—';
  const percent = (part / total) * 100;
  if (percent === 0) return '0%';
  if (percent < 1) return '<1%';
  return `${Math.round(percent)}%`;
}

/** Tháng hiện tại theo giờ Việt Nam (UTC+7): "2026-11". */
export function currentVnMonth(now: Date = new Date()): string {
  return new Date(now.getTime() + 7 * 3_600_000).toISOString().slice(0, 7);
}

/** "2026-11" → "Tháng 11/2026". */
export function monthLabel(month: string): string {
  const [year, value] = month.split('-');
  return `Tháng ${Number(value)}/${year}`;
}

/** Mới nhất trước, không đổi mảng gốc. */
export function sortMonthsDesc<T extends { month: string }>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => b.month.localeCompare(a.month));
}

const grouped = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Số đã lưu → chữ trong ô (có dấu chấm hàng nghìn); chưa có tháng đó → ô trống. */
export function toFormValues(entry?: CostEntry): CostFormValues {
  if (!entry) return { sms: '', storage: '', maps: '' };
  return { sms: grouped(entry.sms), storage: grouped(entry.storage), maps: grouped(entry.maps) };
}

/** Ô trống / không phải số nguyên ≥ 0 → null (không gửi lên server: Number('') = 0 từng gây lỗi ở màn cấu hình). */
export function parseCostForm(values: CostFormValues): CostEntry | null {
  const entry: Partial<CostEntry> = {};
  for (const { key } of COST_FIELDS) {
    const digits = values[key].trim().replace(/\./g, '');
    if (!/^\d+$/.test(digits)) return null;
    const value = Number(digits);
    if (!Number.isSafeInteger(value)) return null;
    entry[key] = value;
  }
  return entry as CostEntry;
}

/** Giá trị cấu hình monthlyActualCosts sau khi ghi (đè) 1 tháng — backend lưu nguyên map, nên phải gửi cả tháng cũ. */
export function upsertMonth(
  rows: readonly ({ month: string } & CostEntry)[],
  month: string,
  entry: CostEntry,
): Record<string, CostEntry> {
  const map = Object.fromEntries(
    rows.map(({ month: key, sms, storage, maps }) => [key, { sms, storage, maps }]),
  );
  return { ...map, [month]: entry };
}
