'use client';

import { AppHealthPanel } from '@/components/app-health/app-health-panel';
import { ActivityCard } from '@/components/dashboard/activity-card';
import { AreaHealthTable } from '@/components/dashboard/area-health-table';
import { FreshFeedCard } from '@/components/dashboard/fresh-feed-card';
import { QueueList } from '@/components/dashboard/queue-list';
import { TodayStrip } from '@/components/dashboard/today-strip';
import { useAppHealth } from '@/hooks/useAppHealth';

// Dashboard tổng quan — A2 (tài liệu nghiệp vụ, mục 85). Dữ liệu thật; không có thì hiện "—". Thứ tự đọc: hôm nay ra
// sao → hoạt động mỗi ngày → việc cần làm → sức khoẻ app → nội dung (G1, G2). Bản đồ mật độ là mục riêng (A8).
export default function DashboardPage() {
  const health = useAppHealth();
  return (
    <div className="flex flex-col gap-6">
      <TodayStrip activeToday={health.health?.users.dau ?? null} activeLoading={health.loading} />
      <ActivityCard />
      <QueueList />
      <AppHealthPanel state={health} />
      <section aria-label="Nội dung" className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <FreshFeedCard />
        </div>
        <div className="lg:col-span-7">
          <AreaHealthTable />
        </div>
      </section>
    </div>
  );
}
