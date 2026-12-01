import { formatCount, formatVnd } from '@/lib/number-format';

export { formatCount as num };

export const money = (value: number | null) => (value === null ? '—' : formatVnd(value));

export const factor = (value: number | null) =>
  value === null ? '—' : (Math.round(value * 100) / 100).toLocaleString('vi-VN');
