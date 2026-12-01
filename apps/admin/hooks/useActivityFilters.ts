import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';

export type PlatformFilter = '' | 'ios' | 'android';
export type CohortFilter = '' | 'new' | 'returning';
export type ActivityView = 'overview' | 'trends';

const PLATFORMS: PlatformFilter[] = ['', 'ios', 'android'];
const COHORTS: CohortFilter[] = ['', 'new', 'returning'];

type Key = 'platform' | 'cohort' | 'user' | 'userName' | 'month' | 'year' | 'view' | 'growth';

/**
 * Bộ lọc thêm của G9 trên URL (cùng chỗ với ?days=&area= của useAnalyticsFilters): thiết bị, người mới / cũ, 1 người
 * cụ thể (kèm tên để hiện chip không cần gọi thêm API), tháng / năm cho biểu đồ xu hướng, khoảng riêng của tăng
 * trưởng, và màn đang xem.
 */
export function useActivityFilters() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const pick = <T extends string>(key: Key, allowed: readonly T[]): T => {
    const value = params.get(key) ?? '';
    return (allowed as readonly string[]).includes(value) ? (value as T) : allowed[0]!;
  };
  const set = React.useCallback(
    (patch: Partial<Record<Key, string>>) => {
      const next = new URLSearchParams(params.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [params, pathname, router],
  );
  return {
    platform: pick('platform', PLATFORMS),
    cohort: pick('cohort', COHORTS),
    userId: params.get('user') ?? '',
    userName: params.get('userName') ?? '',
    month: params.get('month') ?? '',
    year: params.get('year') ?? '',
    growth: pick('growth', ['', '30d', '90d', '6m', '12m']),
    view: pick<ActivityView>('view', ['overview', 'trends']),
    set,
  };
}

/** Tham số gửi API (chỉ phần khác mặc định). */
export function activityQuery(f: { platform: string; cohort: string; userId: string }) {
  return {
    ...(f.platform ? { platform: f.platform } : {}),
    ...(f.cohort ? { cohort: f.cohort } : {}),
    ...(f.userId ? { userId: f.userId } : {}),
  };
}
