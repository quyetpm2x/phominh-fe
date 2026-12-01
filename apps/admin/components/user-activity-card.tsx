'use client';

import { AdminSkeleton } from '@/components/admin-loading';
import { FactList } from '@/components/fact-list';
import { useUserActivityDetail } from '@/hooks/useUserActivityDetail';

// Thời lượng thật từ app_sessions.closed_at.
export function UserActivityCard({ userId }: { userId: string }) {
  const { detail, error } = useUserActivityDetail(userId);
  if (error && !detail)
    return (
      <div className="rounded-xl border border-stone-200 p-4">
        <h3 className="text-sm font-semibold text-stone-900">Hoạt động 30 ngày qua</h3>
        <p className="text-admin-red-text mt-2 text-sm">{error}</p>
      </div>
    );
  if (!detail)
    return (
      <div className="rounded-xl border border-stone-200 p-4">
        <AdminSkeleton rows={3} compact />
      </div>
    );
  return (
    <FactList
      title="Hoạt động 30 ngày qua"
      rows={[
        ['Lượt mở app', detail.sessionCount.toLocaleString('vi-VN')],
        ['Tổng thời gian', `${Math.round(detail.totalMinutes).toLocaleString('vi-VN')} phút`],
        ['Trung bình / lượt', `${detail.avgSessionMinutes.toFixed(1).replace('.', ',')} phút`],
        ['Giờ dùng nhiều nhất', detail.peakHour === null ? '—' : `${detail.peakHour} giờ`],
      ]}
    />
  );
}
