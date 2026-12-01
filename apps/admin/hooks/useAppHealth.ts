import * as React from 'react';

import { useAdminResource } from '@/hooks/useAdminResource';

export type HealthDays = 7 | 30 | 90;
interface Count {
  label: string;
  users: number;
}

export interface AppHealth {
  days: number;
  users: {
    total: number;
    newInWindow: number;
    dau: number;
    wau: number;
    mau: number;
    stickiness: number | null;
  };
  trend: { day: string; activeUsers: number; sessions: number; minutesPerUser: number | null }[];
  usage: {
    sessions: number;
    sessionsPerActiveDay: number | null;
    avgMinutes: number | null;
    medianMinutes: number | null;
    /** Thời lượng TB / trung vị chỉ tính trên ngần này ngày gần nhất. */
    sampleDays: number;
    abnormalCloseRate: number | null;
  };
  push: {
    activeUsers: number;
    reachable: number;
    reachRate: number | null;
    ios: number;
    android: number;
  };
  stability: {
    reportedSessions: number;
    crashFreeRate: number | null;
    crashes: number;
    jsErrors: number;
    apiErrors: number;
    apiErrorsPer100Sessions: number | null;
    coldStartMs: { p50: number; p90: number | null } | null;
  };
  versions: { users: number; appVersions: Count[]; platforms: Count[]; osVersions: Count[] };
  top: {
    errors: { kind: string; message: string; count: number; users: number; lastAt: string }[];
    endpoints: { route: string; statusCode: number | null; count: number }[];
  };
  /** Ghi nhận mới (2026-11-29): chỉ có số từ lúc bắt đầu ghi. */
  telemetry: {
    push: {
      sent: number;
      failed: number;
      opened: number;
      deliveryRate: number | null;
      openRate: number | null;
    };
    api: {
      requests: number;
      errorRate: number | null;
      avgMs: number | null;
      p50: string | null;
      p95: string | null;
      slowest: ApiRoute[];
      failing: ApiRoute[];
    };
    gps: { reported: number; poor: number; medianM: number | null; poorRate: number | null };
  };
}

export interface ApiRoute {
  route: string;
  requests: number;
  errorRate: number | null;
  avgMs: number | null;
  p95: string | null;
}

// Sức khoẻ app (A2): tổng hợp mọi người dùng trong 7 / 30 / 90 ngày.
export function useAppHealth() {
  const [days, setDays] = React.useState<HealthDays>(7);
  const { data, error, loading } = useAdminResource<AppHealth>(
    `/api/admin/analytics/app-health?days=${days}`,
  );
  return { health: data, error, loading, days, setDays };
}
