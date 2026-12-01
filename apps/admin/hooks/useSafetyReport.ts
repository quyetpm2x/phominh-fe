import { useAdminResource } from '@/hooks/useAdminResource';

export interface SafetyReport {
  windowDays: number;
  totalPosts: number;
  totalReports: number;
  reportRatePercent: number;
  avgReviewTimeHours: number | null;
  commentAttackIncidentCount: number;
  voteCollusionFlagCount: number;
  messageReports: number;
  blockedUsers: number;
  pendingMessageRequests: number;
}

// Báo cáo An toàn G7 (tai-lieu-chuc-nang.md #109).
export function useSafetyReport(days: number) {
  const { data, ...state } = useAdminResource<SafetyReport>(
    `/api/admin/analytics/safety-report?days=${days}`,
  );
  return { report: data, ...state };
}
