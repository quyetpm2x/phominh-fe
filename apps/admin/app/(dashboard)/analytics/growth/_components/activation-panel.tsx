'use client';

import { ReportPanel } from '../../_components/report-panel';

import { RateBars } from './rate-bars';

import { BlockBody } from '@/app/(dashboard)/analytics/product/_components/block-body';
import { ColumnChart } from '@/components/charts/column-chart';
import { Headline } from '@/components/user-activity/trends/headline';
import {
  useGrowthBlock,
  type ActivationCohort,
  type ActivationData,
} from '@/hooks/useGrowthHealth';
import {
  durationText,
  percent,
  periodTick,
  periodTitle,
  pooledShare,
} from '@/lib/growth-health-format';

const num = (value: number) => value.toLocaleString('vi-VN');

const pooled = (cohorts: ActivationCohort[], pick: (c: ActivationCohort) => number | null) =>
  pooledShare(cohorts.map((c) => ({ eligible: c.eligible, rate: pick(c) })));

function lines(c: ActivationCohort) {
  if (c.eligible === 0) return [`${num(c.signups)} người đăng ký`, 'Chưa ai đủ 7 ngày'];
  return [
    `${num(c.signups)} người đăng ký · ${num(c.eligible)} đã đủ 7 ngày`,
    `Xem bài: ${percent(c.viewedRate)} · Có tương tác: ${percent(c.interactedRate)}`,
    `Kích hoạt (cả hai): ${percent(c.activatedRate)}`,
    `Trung vị tới lần tương tác đầu: ${durationText(c.medianHours === null ? null : c.medianHours * 60)}`,
  ];
}

// Kích hoạt người mới: trong 7 ngày đầu sau đăng ký, người mới có xem bài của người khác VÀ có ít nhất 1 tương tác
// (tym, bình luận, đăng bài, bấm Tin tưởng) chưa. Chỉ tính người đã đủ 7 ngày nên đợt mới nhất còn ít người.
export function ActivationPanel({ filter }: { filter: Record<string, string> }) {
  const state = useGrowthBlock<ActivationData>('activation', filter);
  const word = filter.unit === 'month' ? 'tháng' : 'tuần';
  const cohorts = state.data?.cohorts ?? [];
  return (
    <ReportPanel
      flush
      title="Kích hoạt người mới (7 ngày đầu)"
      description={`Mỗi cột là nhóm đăng ký cùng ${word}: % người vừa xem bài của người khác vừa có ít nhất 1 tương tác (tym, bình luận, đăng bài, Tin tưởng) trong 7 ngày đầu. Chỉ tính người đã đủ 7 ngày.`}
      aside={
        <Headline
          loading={state.loading}
          value={percent(pooled(cohorts, (c) => c.activatedRate))}
          caption="kích hoạt (gộp 12 đợt)"
        />
      }
    >
      <BlockBody state={state} rows={5}>
        {(data) => (
          <div className="grid gap-6 px-5 pb-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
            <RateBars
              label="Các bước trong 7 ngày đầu (gộp 12 đợt)"
              bars={[
                {
                  label: 'Có xem bài của người khác',
                  rate: pooled(data.cohorts, (c) => c.viewedRate),
                },
                {
                  label: 'Có ít nhất 1 tương tác',
                  rate: pooled(data.cohorts, (c) => c.interactedRate),
                },
                {
                  label: 'Cả hai = kích hoạt',
                  rate: pooled(data.cohorts, (c) => c.activatedRate),
                  note: 'Tính trên người đã đủ 7 ngày, gộp 12 đợt',
                },
              ]}
            />
            <ColumnChart
              label={`Tỉ lệ kích hoạt theo ${word} đăng ký`}
              data={data.cohorts.map((c, i) => ({
                key: c.key,
                tick: periodTick(c.key, data.unit, i === 0),
                value: c.activatedRate === null ? 0 : Math.round(c.activatedRate * 100),
                title: periodTitle(c.key, data.unit),
                lines: lines(c),
              }))}
            />
          </div>
        )}
      </BlockBody>
    </ReportPanel>
  );
}
