import { useAdminResource } from '@/hooks/useAdminResource';

export interface DailySnapshotMetrics {
  g2: {
    newPostsCount: number;
    avgPostAgeHoursWhenViewed: number | null;
    emptyFeedPercent?: number | null;
  };
  g3: {
    newAccountsCount: number;
    onboardingCompletionRate: number | null;
  };
  g4: {
    retentionD1: number | null;
    retentionD7: number | null;
    retentionD30: number | null;
  };
}

export interface LatestSnapshotItem {
  areaId: string | null;
  areaName: string;
  snapshotDate: string;
  metrics: DailySnapshotMetrics;
}

// Sức khỏe theo khu vực G2-G4 (tai-lieu-chuc-nang.md #107) — 1 dòng/khu (+ "Toàn hệ thống"), bản
// mới nhất DailyMetricsSnapshotCronService đã tính (chạy hàng ngày 3h sáng).
export function useLatestSnapshots() {
  const { data, ...state } = useAdminResource<LatestSnapshotItem[]>(
    '/api/admin/analytics/latest-snapshots',
  );
  return { items: data, ...state };
}
