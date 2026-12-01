import { useAdminResource } from '@/hooks/useAdminResource';

export interface TrendBucket {
  key: number;
  users: number;
  sessions: number;
}

export interface UserActivityTrends {
  /** Đủ 24 giờ VN (0–23). */
  byHour: TrendBucket[];
  /** Đủ mọi ngày của tháng đang chọn (1–28/29/30/31). */
  byDayOfMonth: { month: string; days: TrendBucket[] };
  /** Đủ 12 tháng của năm đang chọn, kèm số đăng ký mới mỗi tháng. */
  byMonth: { year: number; months: (TrendBucket & { newUsers: number })[] };
  /** Mỗi ngày trong kỳ: người hoạt động trong ngày / 7 ngày / 30 ngày gần nhất. */
  activity: { day: string; dau: number; wau: number; mau: number }[];
  /** Mỗi ngày trong kỳ: đăng ký mới + tổng người dùng cộng dồn. */
  /** Mốc 'YYYY-MM-DD' (unit day) hoặc 'YYYY-MM' (unit month). */
  growth: { day: string; newUsers: number; totalUsers: number }[];
  growthUnit: 'day' | 'month';
}

// "Xu hướng & tăng trưởng" G9 — cùng bộ lọc (kỳ, khu, thiết bị, nhóm, 1 người) với màn tổng quan.
export function useUserActivityTrends(params: Record<string, string>) {
  const { data, ...state } = useAdminResource<UserActivityTrends>(
    `/api/admin/user-activity/trends?${new URLSearchParams(params)}`,
  );
  return { trends: data, ...state };
}
