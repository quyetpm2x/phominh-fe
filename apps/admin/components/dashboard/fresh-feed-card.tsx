'use client';

import Link from 'next/link';

import { DailyBars } from '@/app/(dashboard)/analytics/_components/daily-bars';
import { FreshFeedStatusPill } from '@/app/(dashboard)/analytics/_components/fresh-feed/fresh-feed-summary';
import type { FreshFeedRate } from '@/app/(dashboard)/analytics/_components/fresh-feed/types';
import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { useAdminResource } from '@/hooks/useAdminResource';
import { FRESH_FEED_TARGET, formatPercent } from '@/lib/fresh-feed';
import { analyticsHref } from '@/lib/nav';

const WINDOW_DAYS = 30;
const fmt = (n: number) => n.toLocaleString('vi-VN');

// G1 — tỉ lệ lượt mở app thấy ít nhất 1 bài mới, 30 ngày qua. Con số chính kèm nhãn đạt / dưới mục tiêu, bên dưới là cột
// % theo ngày có vạch mục tiêu (cùng biểu đồ với trang G1) — rê vào cột để xem số lượt của ngày đó.
export function FreshFeedCard() {
  const { data, error } = useAdminResource<FreshFeedRate>(
    `/api/admin/analytics/fresh-feed-rate?days=${WINDOW_DAYS}`,
  );

  return (
    <section className="flex h-full flex-col rounded-xl border border-stone-200 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold">Tỉ lệ thấy bài mới — G1</h2>
        <Link
          href={analyticsHref('G1')}
          className="text-primary text-xs font-medium hover:underline"
        >
          Xem chi tiết G1 →
        </Link>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-stone-600">
        % lượt mở app thấy ít nhất 1 bài mới quanh Nhà · {WINDOW_DAYS} ngày qua
      </p>
      <AdminError message={error} />
      {!data && !error ? <AdminSkeleton rows={3} compact /> : null}
      {data ? (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-4xl font-bold tabular-nums tracking-tight">
              {formatPercent(data.percentage)}
            </span>
            <FreshFeedStatusPill percent={data.percentage} />
          </div>
          <p className="mt-1 text-xs tabular-nums text-stone-600">
            {fmt(data.sessionsWithNewPost)} / {fmt(data.totalSessions)} lượt mở app
          </p>
          <div className="mt-auto pt-4">
            <DailyBars
              label="Tỉ lệ thấy bài mới theo ngày"
              target={FRESH_FEED_TARGET}
              height={170}
              emptyText="Không có lượt mở app"
              days={data.trend.map((day) => ({
                day: day.day,
                percent: day.percent,
                detail: `${fmt(day.hits)} / ${fmt(day.total)} lượt mở app`,
              }))}
            />
          </div>
        </>
      ) : null}
    </section>
  );
}
