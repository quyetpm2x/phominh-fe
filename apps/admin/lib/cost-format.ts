// Không import gì để node --test nạp trực tiếp được.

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

/** Phần khác 0 mà dưới 1% hiện "<1%", không làm tròn thành 0%. */
export function shareLabel(part: number, total: number): string {
  if (total <= 0) return '—';
  const percent = (part / total) * 100;
  if (percent === 0) return '0%';
  if (percent < 1) return '<1%';
  return `${Math.round(percent)}%`;
}

export function currentVnMonth(now: Date = new Date()): string {
  return new Date(now.getTime() + 7 * 3_600_000).toISOString().slice(0, 7);
}

export function monthLabel(month: string): string {
  const [year, value] = month.split('-');
  return `Tháng ${Number(value)}/${year}`;
}

/** Mới nhất trước, không đổi mảng gốc. */
export function sortMonthsDesc<T extends { month: string }>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => b.month.localeCompare(a.month));
}

const grouped = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function toFormValues(entry?: CostEntry): CostFormValues {
  if (!entry) return { sms: '', storage: '', maps: '' };
  return { sms: grouped(entry.sms), storage: grouped(entry.storage), maps: grouped(entry.maps) };
}

/** Không phải số nguyên không âm thì null để không gửi lên server: Number('') = 0 từng gây lỗi. */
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

/** Backend lưu nguyên map nên phải gửi kèm các tháng cũ. */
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
