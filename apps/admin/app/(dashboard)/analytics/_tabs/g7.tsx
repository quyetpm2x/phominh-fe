'use client';

import { MetricGrid } from '../_components/metric-grid';
import { ReportPanel } from '../_components/report-panel';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import { useSafetyReport, type SafetyReport } from '@/hooks/useSafetyReport';
import { formatPercent } from '@/lib/fresh-feed';

const fmt = (n: number) => n.toLocaleString('vi-VN');

// An toàn & kiểm duyệt — G7 (tai-lieu-chuc-nang.md #109, bussiness §9.7). 2 nhóm: report & xử lý / quan hệ giữa người
// dùng. Toàn hệ thống (không lọc theo khu).
export function AnalyticsG7() {
  const { days } = useAnalyticsFilters();
  const { report, error } = useSafetyReport(days);

  return (
    <>
      <div className="mt-4 flex flex-col gap-4">
        <AdminError message={error} className="rounded-lg px-4 py-3 text-sm" />
        {report ? <SafetyPanels report={report} /> : error ? null : <AdminSkeleton />}
      </div>
    </>
  );
}

function SafetyPanels({ report }: { report: SafetyReport }) {
  return (
    <>
      <ReportPanel
        title="Report & xử lý"
        description={`${report.windowDays} ngày gần nhất, toàn hệ thống.`}
        flush
      >
        <MetricGrid
          metrics={[
            {
              label: 'Tỉ lệ bài bị report',
              value: formatPercent(report.reportRatePercent),
              hint: `${fmt(report.totalReports)} report / ${fmt(report.totalPosts)} bài`,
            },
            {
              label: 'Thời gian xử lý trung bình',
              value:
                report.avgReviewTimeHours === null ? '—' : `${fmt(report.avgReviewTimeHours)} giờ`,
              hint: 'Từ lúc gửi report tới lúc admin xử lý lần đầu',
            },
            {
              label: 'Report tin nhắn',
              value: fmt(report.messageReports),
              hint: 'Tin nhắn bị người nhận báo cáo',
            },
          ]}
        />
      </ReportPanel>
      <ReportPanel title="Quan hệ giữa người dùng" description="Tạo trong kỳ." flush>
        <MetricGrid
          columns={2}
          metrics={[
            { label: 'Lượt chặn người dùng', value: fmt(report.blockedUsers) },
            {
              label: 'Lời mời nhắn tin chưa được chấp nhận',
              value: fmt(report.pendingMessageRequests),
              hint: 'Người nhận chưa chấp nhận hay trả lời',
            },
          ]}
        />
      </ReportPanel>
    </>
  );
}
