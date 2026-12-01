'use client';

import { ReportPostPreview } from '@/components/report-post-preview';
import { ReportQueueView } from '@/components/report-queue-view';

// Report bài đăng — B1.
export default function ReportsB1Page() {
  return (
    <ReportQueueView
      endpoint="/api/admin/reports/posts"
      severeActionLabel="Gỡ bài"
      extraField="removePost"
      renderContent={(report) => ({
        node: report.post ? (
          <ReportPostPreview post={report.post} />
        ) : (
          <p className="text-sm text-stone-600">(Không tìm thấy bài đăng)</p>
        ),
        canAct: true,
      })}
    />
  );
}
