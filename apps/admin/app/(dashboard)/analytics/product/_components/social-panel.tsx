'use client';

import { MetricGrid } from '../../_components/metric-grid';
import { ReportPanel } from '../../_components/report-panel';

import { BlockBody } from './block-body';
import { SeriesChart } from './series-chart';
import { usePeriodBlock } from './simple-blocks';
import { num, type SocialStats } from './types';

import { formatPercent } from '@/lib/fresh-feed';

// Người quen & tin nhắn: số theo kỳ + biểu đồ tin nhắn / hội thoại mới mỗi ngày.
export function SocialPanel() {
  const { days, state, picker } = usePeriodBlock<SocialStats>('social', 30);
  return (
    <ReportPanel
      title="Người quen & tin nhắn"
      description={`Trong ${days} ngày gần nhất.`}
      aside={picker}
      flush
    >
      <BlockBody state={state}>
        {(social) => (
          <>
            <SocialMetrics social={social} />
            <SeriesChart
              days={days}
              series={[
                {
                  key: 'messages',
                  label: 'Tin nhắn',
                  points: social.daily.messages,
                  format: (v) => `${num(v)} tin`,
                },
                {
                  key: 'conversations',
                  label: 'Hội thoại mới',
                  points: social.daily.conversations,
                  format: (v) => `${num(v)} hội thoại`,
                },
              ]}
            />
          </>
        )}
      </BlockBody>
    </ReportPanel>
  );
}

function SocialMetrics({ social }: { social: SocialStats }) {
  return (
    <MetricGrid
      columns={3}
      metrics={[
        {
          label: 'Người quen trung bình mỗi người',
          value: num(social.acquaintancesPerUser),
          hint: 'Tính trên toàn bộ, không theo kỳ',
        },
        { label: 'Hội thoại mới', value: num(social.conversations) },
        { label: 'Tin nhắn', value: num(social.messages) },
        { label: 'Lời mời được chấp nhận', value: formatPercent(social.requestAcceptPercent) },
        {
          label: 'Thời gian tới lúc chấp nhận',
          value: social.avgHoursToAccept === null ? '—' : `${num(social.avgHoursToAccept)} giờ`,
          hint:
            social.avgHoursToAccept === null ? 'Chưa có lời mời nào được chấp nhận' : 'Trung bình',
        },
        {
          label: 'Hội thoại chạm giới hạn tin chờ',
          value: num(social.conversationsAtLimit),
          hint: 'Chưa được chấp nhận, người gửi đã gửi đủ số tin chờ tối đa',
        },
      ]}
    />
  );
}
