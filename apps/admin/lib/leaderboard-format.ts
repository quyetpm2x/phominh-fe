const DAY_MS = 86_400_000;
const VN_OFFSET_MS = 7 * 3_600_000;

export function periodLabel(period: string): string {
  const [year, month] = period.split('-');
  return `Tháng ${Number(month)}/${year}`;
}

/** Kỳ đóng lúc 0h ngày 1 tháng sau, đếm theo ngày lịch VN. */
export function closesInLabel(closesAt: string | Date, now: Date = new Date()): string {
  const dayOf = (time: number) => Math.floor((time + VN_OFFSET_MS) / DAY_MS);
  const lastDay = dayOf(new Date(closesAt).getTime() - 1);
  const days = lastDay - dayOf(now.getTime());
  if (days <= 0) return 'Kết thúc tối nay';
  return `Còn ${days} ngày`;
}

export function vnDate(value: string | Date): string {
  return new Date(value).toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function currentVnPeriod(now: Date = new Date()): string {
  return new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 7);
}

export type RewardFilter = 'all' | 'rewarded' | 'none';

export interface LeaderboardFilter {
  search: string;
  reward: RewardFilter;
}

/** Chỉ gửi phần khác mặc định để cùng bộ lọc trúng cùng khoá cache. */
export function leaderboardQuery(filter: LeaderboardFilter, page: number): string {
  const params = new URLSearchParams();
  if (page > 1) params.set('page', String(page));
  const q = filter.search.trim();
  if (q) params.set('q', q);
  if (filter.reward !== 'all') params.set('reward', filter.reward);
  return params.toString();
}
