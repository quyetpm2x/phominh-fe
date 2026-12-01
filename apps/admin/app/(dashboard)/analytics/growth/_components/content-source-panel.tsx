'use client';

import { ReportPanel } from '../../_components/report-panel';

import { BlockBody } from '@/app/(dashboard)/analytics/product/_components/block-body';
import { MultiColumnChart } from '@/components/charts/multi-column-chart';
import { Headline } from '@/components/user-activity/trends/headline';
import { useGrowthBlock, type ContentSourceData, type SourceCounts } from '@/hooks/useGrowthHealth';
import { SERIES_COLORS } from '@/lib/chart-palette';
import { percent, periodTick, periodTitle } from '@/lib/growth-health-format';

const num = (value: number) => value.toLocaleString('vi-VN');
const sources = (c: SourceCounts) =>
  `${num(c.organic)} thật · ${num(c.collaborator)} CTV · ${num(c.team)} đội ngũ`;

type Period = ContentSourceData['periods'][number];

const SOURCE_SERIES = [
  { id: 'organic', label: 'Người dùng thật', color: SERIES_COLORS[0] },
  { id: 'collaborator', label: 'Cộng tác viên', color: SERIES_COLORS[1] },
  { id: 'team', label: 'Đội ngũ (bài mồi)', color: SERIES_COLORS[2] },
];

// Nội dung tự nhiên: % bài + bình luận do người dùng thật tạo, so với cộng tác viên và đội ngũ (bài mồi, tài khoản hệ
// thống). Nhà đầu tư trừ phần nội dung do đội tự tạo — tỉ lệ này cần tăng dần khi khu đủ đông.
export function ContentSourcePanel({ filter }: { filter: Record<string, string> }) {
  const state = useGrowthBlock<ContentSourceData>('content-source', filter);
  const word = filter.unit === 'month' ? 'tháng' : 'tuần';
  const done = state.data?.periods[state.data.periods.length - 2];
  return (
    <ReportPanel
      flush
      title="Nội dung do người dùng thật tạo"
      description={`Bài đăng + bình luận mỗi ${word} chia theo nguồn — phần người dùng thật cần lớn dần. Không tính bài bị gỡ, bình luận bị ẩn. Lọc khu theo vị trí bài.`}
      aside={
        <Headline
          loading={state.loading}
          value={percent(done?.organicShare ?? null)}
          caption={`nội dung thật · ${word} trước`}
        />
      }
    >
      <BlockBody state={state} rows={5}>
        {(data) => (
          <div className="flex flex-col gap-3 px-5 pb-5">
            <MultiColumnChart
              mode="percent"
              series={SOURCE_SERIES}
              label={`Cơ cấu nguồn nội dung theo ${word}`}
              data={data.periods.map((p, i) => ({
                key: p.key,
                tick: periodTick(p.key, data.unit, i === 0),
                title: `${periodTitle(p.key, data.unit)}${p.key === data.current ? ' (đang chạy)' : ''}`,
                values: {
                  organic: p.posts.organic + p.comments.organic,
                  collaborator: p.posts.collaborator + p.comments.collaborator,
                  team: p.posts.team + p.comments.team,
                },
                extra: [`Bài: ${sources(p.posts)}`, `Bình luận: ${sources(p.comments)}`],
              }))}
            />
            <SourceTable periods={data.periods} unit={data.unit} current={data.current} />
          </div>
        )}
      </BlockBody>
    </ReportPanel>
  );
}

function SourceTable(props: {
  periods: Period[];
  unit: ContentSourceData['unit'];
  current: string;
}) {
  return (
    <details className="text-xs">
      <summary className="text-primary cursor-pointer font-semibold">Xem bảng số</summary>
      <table className="mt-2 w-full text-left tabular-nums">
        <thead className="text-stone-600">
          <tr className="border-b border-stone-200">
            <th className="py-1.5 font-medium">Kỳ</th>
            <th className="py-1.5 text-right font-medium">Bài (thật · CTV · đội ngũ)</th>
            <th className="py-1.5 text-right font-medium">Bình luận (thật · CTV · đội ngũ)</th>
            <th className="py-1.5 text-right font-medium">Nội dung thật</th>
          </tr>
        </thead>
        <tbody>
          {[...props.periods].reverse().map((p) => (
            <tr key={p.key} className="border-b border-stone-100 text-stone-900 last:border-0">
              <td className="py-1.5 text-stone-800">
                {periodTitle(p.key, props.unit)}
                {p.key === props.current ? ' (đang chạy)' : ''}
              </td>
              <td className="py-1.5 text-right">{sources(p.posts)}</td>
              <td className="py-1.5 text-right">{sources(p.comments)}</td>
              <td className="py-1.5 text-right font-semibold">{percent(p.organicShare)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
