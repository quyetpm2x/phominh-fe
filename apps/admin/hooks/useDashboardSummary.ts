import { useAdminResource } from '@/hooks/useAdminResource';

export interface DashboardSummary {
  newUsersToday: number;
  newPostsToday: number;
  pendingReports: number;
}

// Đếm trực tiếp lúc gọi, không qua snapshot.
export function useDashboardSummary() {
  const { data, ...state } = useAdminResource<DashboardSummary>(
    '/api/admin/analytics/dashboard-summary',
  );
  return { summary: data, ...state };
}
