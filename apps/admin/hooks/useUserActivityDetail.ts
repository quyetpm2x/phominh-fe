import * as React from 'react';

import { useAdminResource } from '@/hooks/useAdminResource';

export interface UserActivityDetail {
  sessionCount: number;
  totalMinutes: number;
  avgSessionMinutes: number;
  peakHour: number | null;
}

export function useUserActivityDetail(userId: string | null) {
  const path = React.useMemo(() => {
    if (!userId) return null;
    const dateTo = new Date();
    const dateFrom = new Date(dateTo);
    dateFrom.setUTCDate(dateFrom.getUTCDate() - 30);
    return `/api/admin/user-activity/${userId}?${new URLSearchParams({ dateFrom: dateFrom.toISOString(), dateTo: dateTo.toISOString() })}`;
  }, [userId]);
  const { data, ...state } = useAdminResource<UserActivityDetail>(path);
  return { detail: data, ...state };
}
