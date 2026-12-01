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

// Bản mới nhất do cron tính lúc 3h sáng mỗi ngày, 1 dòng mỗi khu kèm dòng "Toàn hệ thống".
export function useLatestSnapshots() {
  const { data, ...state } = useAdminResource<LatestSnapshotItem[]>(
    '/api/admin/analytics/latest-snapshots',
  );
  return { items: data, ...state };
}
