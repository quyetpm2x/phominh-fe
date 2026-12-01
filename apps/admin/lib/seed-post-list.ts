// Danh sách bài khởi động (E1): khoá lọc vị trí, nhãn trạng thái, bộ đếm ký tự.
// Không import runtime file lib khác để node --test nạp trực tiếp được.
import type { Tone } from './types';

export const ALL_PLACES = 'all';
/** Khoá lọc cho bài không biết tên vị trí (trùng hằng UNNAMED_PLACE của backend). */
export const UNNAMED_PLACE = '__unnamed';

/** Bài đã bị gỡ / hết hạn thì có nhãn; bài đang hiện thì không. */
export function seedStatusPill(status: string): { label: string; tone: Tone } | null {
  if (status === 'removed') return { label: 'Đã gỡ', tone: 'bad' };
  if (status === 'expired') return { label: 'Hết hạn', tone: 'neutral' };
  return null;
}

/** "120 / 2.000"; `near` khi còn dưới 10% để đổi màu cảnh báo. */
export function contentCounter(length: number, max: number): { text: string; near: boolean } {
  const fmt = (n: number) => n.toLocaleString('vi-VN');
  return { text: `${fmt(length)} / ${fmt(max)}`, near: length >= max * 0.9 };
}
