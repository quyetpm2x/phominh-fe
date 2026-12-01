'use client';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { ActivityChart } from '@/components/app-health/activity-chart';
import { HealthDaysSelect } from '@/components/app-health/app-health-panel';
import { useAppHealth } from '@/hooks/useAppHealth';

// Hàng "Hoạt động mỗi ngày" trên A2: kỳ (7 / 30 / 90 ngày) chọn riêng, không kéo theo khối Sức khoẻ app.
export function ActivityCard() {
  const activity = useAppHealth();
  if (activity.health) {
    return (
      <ActivityChart
        trend={activity.health.trend}
        days={activity.health.days}
        controls={<HealthDaysSelect days={activity.days} onChange={activity.setDays} />}
      />
    );
  }
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <AdminError message={activity.error} />
      {activity.error ? null : <AdminSkeleton rows={3} compact />}
    </div>
  );
}
