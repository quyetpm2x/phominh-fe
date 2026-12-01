'use client';

import { MetricGrid } from '../_components/metric-grid';
import { ReportPanel } from '../_components/report-panel';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { useAdminResource } from '@/hooks/useAdminResource';
import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import { formatPercent } from '@/lib/fresh-feed';

interface Engagement {
  posts: number;
  postsWithCommentsPercent: number;
  anonymousPostPercent: number;
  likesPerPost: number | null;
  commentsPerPost: number | null;
  comments: number;
  anonymousCommentPercent: number;
  mentions: number;
}

const num = (value: number | null) => (value === null ? '—' : value.toLocaleString('vi-VN'));

// G5 — Tương tác nội dung, tính trên các bài đăng trong khoảng và khu đã chọn. 2 nhóm: bài đăng / bình luận & tag.
export function AnalyticsG5() {
  const { query, days } = useAnalyticsFilters();
  const { data, error } = useAdminResource<Engagement>(`/api/admin/analytics/engagement?${query}`);
  return (
    <>
      <div className="mt-4 flex flex-col gap-4">
        <AdminError message={error} />
        {!data && !error ? <AdminSkeleton /> : null}
        {data ? <EngagementPanels data={data} days={days} /> : null}
      </div>
    </>
  );
}

function EngagementPanels({ data, days }: { data: Engagement; days: number }) {
  return (
    <>
      <ReportPanel title="Bài đăng" description={`Bài đăng trong ${days} ngày gần nhất.`} flush>
        <MetricGrid
          metrics={[
            { label: 'Bài đăng', value: num(data.posts) },
            {
              label: 'Bài có bình luận',
              value: formatPercent(data.postsWithCommentsPercent),
              hint: 'Có ít nhất 1 bình luận',
            },
            { label: 'Bài ẩn danh', value: formatPercent(data.anonymousPostPercent) },
            { label: 'Tym trung bình mỗi bài', value: num(data.likesPerPost) },
            { label: 'Bình luận trung bình mỗi bài', value: num(data.commentsPerPost) },
          ]}
        />
      </ReportPanel>
      <ReportPanel title="Bình luận & tag" description="Trên các bài đăng trong kỳ." flush>
        <MetricGrid
          metrics={[
            { label: 'Bình luận', value: num(data.comments) },
            { label: 'Bình luận ẩn danh', value: formatPercent(data.anonymousCommentPercent) },
            { label: 'Lượt tag người khác', value: num(data.mentions) },
          ]}
        />
      </ReportPanel>
    </>
  );
}
