import { useAdminResource } from '@/hooks/useAdminResource';

interface PeriodSummary {
  activeUserCount: number;
  totalSessions: number;
  avgSessionMinutes: number;
}

export interface UserActivityOverview extends PeriodSummary {
  newActiveUsers: number;
  /** Trung vị chỉ tính trên `medianSampleDays` ngày cuối kỳ. */
  medianSessionMinutes: number | null;
  medianSampleDays: number;
  totalMinutes: number;
  previous: PeriodSummary & { newActiveUsers: number };
  /** Từng ngày VN trong kỳ, cũ → mới. */
  daily: { day: string; activeUsers: number; sessions: number }[];
  /** Đủ 7 × 24 ô: weekday 1 = Thứ 2 … 7 = Chủ nhật, giờ VN. */
  heatmap: { weekday: number; hour: number; count: number }[];
  sessionLengths: { key: string; count: number }[];
  unclosedSessions: number;
  activeDays: { key: string; count: number }[];
  platforms: { platform: string; users: number }[];
  contributors: { posters: number; commenters: number; creators: number };
  topUsers: {
    userId: string;
    name: string | null;
    sessions: number;
    minutes: number;
    activeDays: number;
  }[];
}

// Thống kê hoạt động người dùng — G9 (bổ sung ngoài 117 mục gốc, thảo luận 2026-08-17). Thời lượng
// dùng THẬT tính từ app_sessions.closed_at — không phải ước lượng. Kèm kỳ trước cùng độ dài để so sánh.
export function useUserActivityOverview(
  dateFrom: string,
  dateTo: string,
  areaId = '',
  extra: Record<string, string> = {},
) {
  const { data, ...state } = useAdminResource<UserActivityOverview>(
    `/api/admin/user-activity/overview?${new URLSearchParams({ dateFrom, dateTo, ...(areaId ? { areaId } : {}), ...extra })}`,
  );
  return { overview: data, ...state };
}
