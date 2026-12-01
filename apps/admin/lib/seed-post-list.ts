// Không import runtime file lib khác để node --test nạp trực tiếp được.
import { formatCount } from './number-format.ts';
import type { Tone } from './types';

export const ALL_PLACES = 'all';
/** Trùng hằng UNNAMED_PLACE của backend. */
export const UNNAMED_PLACE = '__unnamed';

export function seedStatusPill(status: string): { label: string; tone: Tone } | null {
  if (status === 'removed') return { label: 'Đã gỡ', tone: 'bad' };
  if (status === 'expired') return { label: 'Hết hạn', tone: 'neutral' };
  return null;
}

/** `near` khi còn dưới 10% để đổi màu cảnh báo. */
export function contentCounter(length: number, max: number): { text: string; near: boolean } {
  return { text: `${formatCount(length)} / ${formatCount(max)}`, near: length >= max * 0.9 };
}
