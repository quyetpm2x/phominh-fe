'use client';

import { ReportPanel } from '../../_components/report-panel';

import { RateBars } from './rate-bars';

import { BlockBody } from '@/app/(dashboard)/analytics/product/_components/block-body';
import { LineChart } from '@/components/charts/line-chart';
import { Headline } from '@/components/user-activity/trends/headline';
import { useGrowthBlock, type CreatorsData } from '@/hooks/useGrowthHealth';
import { percent, periodTick, periodTitle } from '@/lib/growth-health-format';

const num = (value: number) => value.toLocaleString('vi-VN');

// Người tạo nội dung: % người hoạt động có đăng bài / bình luận trong kỳ, và độ tập trung — nếu vài người viết gần hết
// nội dung thì cộng đồng dễ gãy khi họ rời đi.
export function CreatorsPanel({ filter }: { filter: Record<string, string> }) {
  const state = useGrowthBlock<CreatorsData>('creators', filter);
  const word = filter.unit === 'month' ? 'tháng' : 'tuần';
  const done = state.data?.periods[state.data.periods.length - 2];
  return (
    <ReportPanel
      flush
      title="Người tạo nội dung"
      description={`% người có mở app trong ${word} mà cũng đăng bài hoặc bình luận trong ${word} đó. Lọc khu theo Nhà của người dùng.`}
      aside={
        <Headline
          loading={state.loading}
          value={percent(done?.creatorRate ?? null)}
          caption={`có tạo nội dung · ${word} trước`}
        />
      }
    >
      <BlockBody state={state} rows={5}>
        {(data) => (
          <div className="flex flex-col gap-4 px-5 pb-5">
            <LineChart
              label={`% người hoạt động có tạo nội dung theo ${word}`}
              data={data.periods.map((p, i) => ({
                key: p.key,
                tick: periodTick(p.key, data.unit, i === 0),
                value: p.creatorRate === null ? 0 : Math.round(p.creatorRate * 100),
                title: `${periodTitle(p.key, data.unit)}${p.key === data.current ? ' (đang chạy)' : ''}`,
                lines: [
                  `${num(p.creators)} / ${num(p.active)} người hoạt động có tạo nội dung (${percent(p.creatorRate)})`,
                  `${num(p.posters)} người đăng bài (${percent(p.posterRate)})`,
                ],
              }))}
            />
            <Concentration value={data.concentration} />
          </div>
        )}
      </BlockBody>
    </ReportPanel>
  );
}

function Concentration({ value }: { value: CreatorsData['concentration'] }) {
  return (
    <div className="rounded-lg bg-stone-50 px-4 py-3">
      <p className="mb-2 text-xs font-semibold text-stone-700">
        Độ tập trung nội dung · 30 ngày gần nhất
        {value.authors > 0
          ? ` · ${num(value.authors)} người viết ${num(value.total)} bài + bình luận`
          : ''}
      </p>
      {value.authors === 0 ? (
        <p className="text-sm text-stone-700">Chưa có nội dung nào của người dùng thật.</p>
      ) : (
        <RateBars
          label="Phần nội dung của nhóm viết nhiều nhất"
          bars={[
            { label: '10% người viết nhiều nhất tạo', rate: value.top10Share },
            { label: 'Riêng người viết nhiều nhất tạo', rate: value.top1Share },
          ]}
        />
      )}
    </div>
  );
}
