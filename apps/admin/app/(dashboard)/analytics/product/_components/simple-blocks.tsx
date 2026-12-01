'use client';

import * as React from 'react';

import { MetricGrid } from '../../_components/metric-grid';
import { ReportPanel } from '../../_components/report-panel';

import { BlockBody } from './block-body';
import { PeriodPicker, dayOptions } from './period-picker';
import { SeriesChart } from './series-chart';
import {
  PERIODS,
  num,
  productPath,
  type ActiveUsers,
  type ContentStats,
  type Period,
  type RewardStats,
} from './types';
import { useProductBlock } from './use-product-block';

import { formatVnd } from '@/lib/analytics-format';
import { formatPercent } from '@/lib/fresh-feed';

/** Khối có kỳ riêng: giữ lựa chọn kỳ + tải đúng dữ liệu của kỳ đó. */
export function usePeriodBlock<T>(block: string, initial: Period) {
  const [days, setDays] = React.useState<Period>(initial);
  const state = useProductBlock<T>(productPath(block, { days }));
  const picker = (
    <PeriodPicker
      label="Khoảng thời gian của khối"
      value={days}
      options={dayOptions(PERIODS)}
      onChange={setDays}
    />
  );
  return { days, state, picker };
}

export function ActiveUsersPanel() {
  const { days, state, picker } = usePeriodBlock<ActiveUsers>('active-users', 30);
  return (
    <ReportPanel
      title="Người dùng hoạt động"
      description="Người khác nhau có mở app theo ngày lịch VN: hôm nay, 7 và 30 ngày gần nhất tính cả hôm nay. Không tính cộng tác viên. Biểu đồ theo kỳ chọn ở góc."
      aside={picker}
      flush
    >
      <BlockBody state={state}>
        {(users) => (
          <>
            <MetricGrid
              columns={4}
              metrics={[
                { label: 'Hôm nay (DAU)', value: num(users.dau) },
                { label: '7 ngày (WAU)', value: num(users.wau) },
                { label: '30 ngày (MAU)', value: num(users.mau) },
                {
                  label: 'DAU / MAU',
                  value: formatPercent(users.stickinessPercent),
                  hint: 'Độ bám: người dùng tháng quay lại mỗi ngày',
                },
              ]}
            />
            <SeriesChart
              days={days}
              series={[
                {
                  key: 'active',
                  label: 'Người hoạt động',
                  points: users.daily.activeUsers,
                  format: (v) => `${num(v)} người`,
                },
              ]}
            />
          </>
        )}
      </BlockBody>
    </ReportPanel>
  );
}

const REWARD_OPTIONS: readonly { value: Period | null; label: string }[] = [
  { value: null, label: 'Tất cả' },
  ...dayOptions(PERIODS),
];

export function RewardsPanel() {
  const [days, setDays] = React.useState<Period | null>(null);
  const state = useProductBlock<RewardStats>(productPath('rewards', { days }));
  return (
    <ReportPanel
      title="Tiền thưởng"
      description={
        days
          ? `Yêu cầu rút tiền gửi trong ${days} ngày gần nhất.`
          : 'Mọi yêu cầu rút tiền từ trước tới nay.'
      }
      aside={
        <PeriodPicker
          label="Kỳ của khối Tiền thưởng"
          value={days}
          options={REWARD_OPTIONS}
          onChange={setDays}
        />
      }
      flush
    >
      <BlockBody state={state}>
        {(rewards) => (
          <>
            <MetricGrid
              columns={3}
              metrics={[
                { label: 'Đã chi', value: formatVnd(rewards.paid) },
                { label: 'Đang chờ / xử lý', value: formatVnd(rewards.awaiting) },
                { label: 'Chi lỗi', value: formatVnd(rewards.failed) },
              ]}
            />
            <SeriesChart
              days={days ?? 90}
              series={[
                {
                  key: 'requested',
                  label: 'Yêu cầu rút',
                  points: rewards.daily.payoutRequested,
                  format: formatVnd,
                },
                {
                  key: 'paid',
                  label: 'Đã chi',
                  points: rewards.daily.payoutPaid,
                  format: formatVnd,
                },
              ]}
            />
          </>
        )}
      </BlockBody>
    </ReportPanel>
  );
}

export function ContentPanel() {
  const { days, state, picker } = usePeriodBlock<ContentStats>('content', 30);
  return (
    <ReportPanel
      title="Nội dung"
      description={`Trong ${days} ngày gần nhất. Không tính bài mồi, bài đã gỡ, bình luận đã ẩn.`}
      aside={picker}
      flush
    >
      <BlockBody state={state}>
        {(content) => (
          <>
            <MetricGrid
              columns={3}
              metrics={[
                { label: 'Bài đăng', value: num(content.posts) },
                { label: 'Bài ẩn danh', value: formatPercent(content.anonymousPostPercent) },
                { label: 'Lượt tag', value: num(content.mentions) },
                { label: 'Bình luận', value: num(content.comments) },
                {
                  label: 'Bình luận ẩn danh',
                  value: formatPercent(content.anonymousCommentPercent),
                },
              ]}
            />
            <SeriesChart
              days={days}
              series={[
                {
                  key: 'posts',
                  label: 'Bài đăng',
                  points: content.daily.posts,
                  format: (v) => `${num(v)} bài`,
                },
                {
                  key: 'comments',
                  label: 'Bình luận',
                  points: content.daily.comments,
                  format: (v) => `${num(v)} bình luận`,
                },
              ]}
            />
          </>
        )}
      </BlockBody>
    </ReportPanel>
  );
}
