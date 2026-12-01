'use client';

import { cn } from '@pho-minh/ui';
import Link from 'next/link';

import { AdminError } from '@/components/admin-error';
import { SkeletonBlock } from '@/components/admin-loading';
import { useDashboardSummary } from '@/hooks/useDashboardSummary';

// Dải "Hôm nay" đầu trang: 4 số cốt lõi trong 1 khung, ngăn bằng vạch mảnh. Report chờ > 0 thì tô đỏ + bấm tới B1.
// Số nào chưa tải xong thì hiện khung xương đúng chỗ số (không hiện "—" như thể không có dữ liệu).
export function TodayStrip({
  activeToday,
  activeLoading,
}: {
  activeToday: number | null;
  activeLoading: boolean;
}) {
  const { summary, error, loading } = useDashboardSummary();
  const items: Item[] = [
    {
      label: 'Người hoạt động',
      value: activeToday,
      loading: activeLoading,
      hint: 'Mở app từ 0h hôm nay (giờ VN), không tính CTV',
    },
    {
      label: 'Người dùng mới',
      value: summary?.newUsersToday ?? null,
      loading,
      hint: 'Đăng ký từ 0h hôm nay (giờ VN), không tính CTV',
    },
    {
      label: 'Bài đăng mới',
      value: summary?.newPostsToday ?? null,
      loading,
      hint: 'Không tính bài mồi, bài đã gỡ',
    },
    {
      label: 'Report chờ xử lý',
      value: summary?.pendingReports ?? null,
      loading,
      hint: 'Bấm để xử lý',
      href: '/reports/b1',
      alert: (summary?.pendingReports ?? 0) > 0,
    },
  ];
  return (
    <section aria-label="Hôm nay" className="flex flex-col gap-2">
      <AdminError message={error} />
      <div className="grid grid-cols-2 divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white md:grid-cols-4 md:divide-x">
        {items.map((item) => (
          <TodayItem key={item.label} item={item} />
        ))}
      </div>
    </section>
  );
}

type Item = {
  label: string;
  value: number | null;
  loading: boolean;
  hint: string;
  href?: string;
  alert?: boolean;
};

function TodayItem({ item }: { item: Item }) {
  const body = (
    <>
      <p className="text-xs font-medium text-stone-600">{item.label}</p>
      <p
        className={cn(
          'mt-1 text-3xl font-semibold tabular-nums tracking-tight',
          item.alert ? 'text-admin-red-text' : 'text-stone-900',
        )}
      >
        {item.loading ? (
          <SkeletonBlock className="h-8 w-16 align-middle" />
        ) : item.value === null ? (
          '—'
        ) : (
          item.value.toLocaleString('vi-VN')
        )}
      </p>
      <p className="mt-0.5 text-xs text-stone-600">{item.hint}</p>
    </>
  );
  return item.href ? (
    <Link href={item.href} className="hover:bg-stone-25 block px-5 py-4 transition-colors">
      {body}
    </Link>
  ) : (
    <div className="px-5 py-4">{body}</div>
  );
}
