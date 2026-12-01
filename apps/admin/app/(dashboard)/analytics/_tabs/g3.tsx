'use client';

import { BarList } from '../_components/bar-list';
import { MetricGrid } from '../_components/metric-grid';
import { ReportPanel } from '../_components/report-panel';
import { SnapshotTable, type SnapshotColumn } from '../_components/snapshot-table';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { useAdminResource } from '@/hooks/useAdminResource';
import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import { funnelItems } from '@/lib/analytics-format';
import { formatPercent } from '@/lib/fresh-feed';

const fmt = (n: number) => n.toLocaleString('vi-VN');

const COLUMNS: SnapshotColumn[] = [
  { header: 'Tài khoản mới', render: (i) => fmt(i.metrics.g3.newAccountsCount) },
  {
    header: 'Hoàn tất onboarding',
    render: (i) => formatPercent(i.metrics.g3.onboardingCompletionRate),
  },
];

interface Funnel {
  steps: { label: string; count: number; percentOfFirst: number | null }[];
  otp: { sent: number; verified: number; successPercent: number };
  quickLoginApprox: number;
}

// G3 — Tăng trưởng & kích hoạt. Phễu theo tài khoản đăng ký trong khoảng đã chọn (mỗi bước ghi % sang bước sau). OTP
// chưa gắn tài khoản nên luôn tính toàn hệ thống. "Nguồn tải app" cần SDK attribution (Adjust/AppsFlyer…) nên chưa có.
export function AnalyticsG3() {
  const { query, days } = useAnalyticsFilters();
  const { data, error } = useAdminResource<Funnel>(`/api/admin/analytics/funnel?${query}`);
  return (
    <>
      <div className="mt-4 flex flex-col gap-4">
        <AdminError message={error} />
        {!data && !error ? <AdminSkeleton rows={4} /> : null}
        {data ? (
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <ReportPanel
              title="Phễu đăng ký"
              description={`Người đăng ký trong ${days} ngày gần nhất đi được tới bước nào.`}
            >
              <BarList items={funnelItems(data.steps)} empty="Chưa có ai đăng ký trong kỳ này." />
            </ReportPanel>
            <ReportPanel title="Đăng nhập" description="Toàn hệ thống, không lọc theo khu." flush>
              <MetricGrid
                columns={2}
                metrics={[
                  {
                    label: 'OTP xác thực thành công',
                    value: formatPercent(data.otp.successPercent),
                    hint: `${fmt(data.otp.verified)} / ${fmt(data.otp.sent)} lượt gửi`,
                  },
                  {
                    label: 'Đăng nhập nhanh (xấp xỉ)',
                    value: fmt(data.quickLoginApprox),
                    hint: 'Gồm cả token bị bỏ khi xoá gợi ý, nên có thể cao hơn số lần dùng thật',
                  },
                ]}
              />
            </ReportPanel>
          </div>
        ) : null}
        <SnapshotTable columns={COLUMNS} />
      </div>
    </>
  );
}
