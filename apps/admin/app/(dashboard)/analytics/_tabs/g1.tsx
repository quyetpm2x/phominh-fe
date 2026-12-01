'use client';

import { DailyBars } from '../_components/daily-bars';
import { FreshFeedSummary } from '../_components/fresh-feed/fresh-feed-summary';
import { FreshFeedTable } from '../_components/fresh-feed/fresh-feed-table';
import type { FreshFeedRate } from '../_components/fresh-feed/types';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { useAdminResource } from '@/hooks/useAdminResource';
import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import { FRESH_FEED_TARGET } from '@/lib/fresh-feed';

export const G1_DEFAULT_DAYS = 7;

// G1 — Tỉ lệ thấy bài mới: % lượt mở app thấy ít nhất 1 bài mới. Lọc theo khu = người dùng có Nhà trong bán kính khu.
// Bố cục: tóm tắt (con số, mục tiêu, so với kỳ trước) bên trái biểu đồ cột theo ngày; bảng theo ngày thu gọn bên dưới.
export function AnalyticsG1() {
  const { query } = useAnalyticsFilters(G1_DEFAULT_DAYS);
  const { data, error } = useAdminResource<FreshFeedRate>(
    `/api/admin/analytics/fresh-feed-rate?${query}`,
  );
  return (
    <>
      <div className="mt-4">
        <AdminError message={error} />
        {data ? <Report data={data} /> : null}
        {!data && !error ? <AdminSkeleton /> : null}
      </div>
    </>
  );
}

function Report({ data }: { data: FreshFeedRate }) {
  return (
    <section
      aria-label="Tỉ lệ thấy bài mới"
      className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
    >
      <div className="grid gap-8 p-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:p-6">
        <FreshFeedSummary data={data} />
        <div className="min-w-0">
          <h3 className="mb-3 text-sm font-semibold text-stone-700">Theo ngày</h3>
          <DailyBars
            label="Tỉ lệ thấy bài mới theo ngày"
            target={FRESH_FEED_TARGET}
            emptyText="Không có lượt mở app"
            days={data.trend.map((day) => ({
              day: day.day,
              percent: day.percent,
              detail: `${day.hits.toLocaleString('vi-VN')} / ${day.total.toLocaleString('vi-VN')} lượt mở app`,
            }))}
          />
        </div>
      </div>
      <p className="border-t border-stone-200 bg-stone-50 px-5 py-3 text-xs leading-relaxed text-stone-600">
        Một lượt mở app được tính là &ldquo;thấy bài mới&rdquo; khi trong lần mở đó người dùng xem
        ít nhất 1 bài lần đầu. Không tính cộng tác viên. Chọn khu = chỉ tính người có Nhà trong bán
        kính khu đó. Ngày giờ theo Việt Nam.
      </p>
      <FreshFeedTable days={data.trend} />
    </section>
  );
}
