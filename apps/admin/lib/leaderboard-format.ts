// Định dạng + lọc cho I2 (Bảng xếp hạng thưởng). Hàm thuần — test chạy thẳng bằng node --test.

const DAY_MS = 86_400_000;
const VN_OFFSET_MS = 7 * 3_600_000;

/** "2026-10" → "Tháng 10/2026". */
export function periodLabel(period: string): string {
  const [year, month] = period.split('-');
  return `Tháng ${Number(month)}/${year}`;
}

/** Ngày lịch VN còn lại tới lúc kỳ đóng (0h ngày 1 tháng sau): "Còn 2 ngày" / "Kết thúc tối nay". */
export function closesInLabel(closesAt: string | Date, now: Date = new Date()): string {
  const dayOf = (time: number) => Math.floor((time + VN_OFFSET_MS) / DAY_MS);
  const lastDay = dayOf(new Date(closesAt).getTime() - 1);
  const days = lastDay - dayOf(now.getTime());
  if (days <= 0) return 'Kết thúc tối nay';
  return `Còn ${days} ngày`;
}

/** Ngày VN dạng "01/12/2026". */
export function vnDate(value: string | Date): string {
  return new Date(value).toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export const formatMoney = (value: number) => `${value.toLocaleString('vi-VN')}đ`;

/** Kỳ (YYYY-MM) đang chạy theo giờ VN. */
export function currentVnPeriod(now: Date = new Date()): string {
  return new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 7);
}

export type RewardFilter = 'all' | 'rewarded' | 'none';

export interface LeaderboardFilter {
  search: string;
  reward: RewardFilter;
}

/**
 * Tham số API cho bảng xếp hạng (tìm / lọc / phân trang làm ở backend): chỉ gửi phần khác mặc định để cùng bộ lọc trúng
 * cùng khoá cache. VD "page=2&q=huong&reward=rewarded".
 */
export function leaderboardQuery(filter: LeaderboardFilter, page: number): string {
  const params = new URLSearchParams();
  if (page > 1) params.set('page', String(page));
  const q = filter.search.trim();
  if (q) params.set('q', q);
  if (filter.reward !== 'all') params.set('reward', filter.reward);
  return params.toString();
}
