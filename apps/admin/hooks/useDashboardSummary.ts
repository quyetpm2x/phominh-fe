import { useAdminResource } from '@/hooks/useAdminResource';

export interface DashboardSummary {
  newUsersToday: number;
  newPostsToday: number;
  pendingReports: number;
}

// 3 số liệu cốt lõi (tai-lieu-chuc-nang.md #85) — dữ liệu THẬT, đếm trực tiếp lúc gọi (không qua
// snapshot cron chưa xây).
export function useDashboardSummary() {
  const { data, ...state } = useAdminResource<DashboardSummary>(
    '/api/admin/analytics/dashboard-summary',
  );
  return { summary: data, ...state };
}
