'use client';

import { ReportPanel } from '../../_components/report-panel';

import { BlockBody } from '@/app/(dashboard)/analytics/product/_components/block-body';
import { ColumnChart } from '@/components/charts/column-chart';
import { MultiColumnChart } from '@/components/charts/multi-column-chart';
import { Headline } from '@/components/user-activity/trends/headline';
import { useGrowthBlock, type AccountingData } from '@/hooks/useGrowthHealth';
import { SERIES_COLORS } from '@/lib/chart-palette';
import { periodTick, periodTitle } from '@/lib/growth-health-format';

const num = (value: number) => value.toLocaleString('vi-VN');

// Phân rã người hoạt động mỗi kỳ so với kỳ trước: hoạt động = mới + quay lại + ở lại; rời đi = có kỳ trước, vắng kỳ
// này. Tỉ số tăng trưởng = (mới + quay lại) / rời đi — trên 1 là đang lớn, dưới 1 là co lại.
export function AccountingPanel({ filter }: { filter: Record<string, string> }) {
  const state = useGrowthBlock<AccountingData>('accounting', filter);
  const word = filter.unit === 'month' ? 'tháng' : 'tuần';
  // Kỳ trọn gần nhất (bỏ kỳ đang chạy).
  const done = state.data?.periods[state.data.periods.length - 2];
  return (
    <ReportPanel
      flush
      title="Biến động người hoạt động"
      description={`Cột trên: người hoạt động mỗi ${word}, chia ra người ở lại (có cả ${word} trước), quay lại (vắng ${word} trước) và mới đăng ký — cột cao dần là đang lớn. Cột dưới: người rời đi (có ${word} trước, vắng ${word} này).`}
      aside={
        <Headline
          loading={state.loading}
          value={done?.quickRatio == null ? '—' : String(done.quickRatio).replace('.', ',')}
          caption={
            done
              ? `tỉ số tăng trưởng · ${periodTitle(done.key, filter.unit === 'month' ? 'month' : 'week')}`
              : 'tỉ số tăng trưởng'
          }
        />
      }
    >
      <BlockBody state={state} rows={6}>
        {(data) => (
          <div className="flex flex-col gap-3 px-5 pb-5">
            <AccountingCharts data={data} word={word} />
            <AccountingTable data={data} />
          </div>
        )}
      </BlockBody>
    </ReportPanel>
  );
}

const ACTIVE_SERIES = [
  { id: 'retained', label: 'Ở lại', color: SERIES_COLORS[0] },
  { id: 'resurrected', label: 'Quay lại', color: SERIES_COLORS[1] },
  { id: 'newUsers', label: 'Mới đăng ký', color: SERIES_COLORS[2] },
];

/** Cột chồng người hoạt động (1 trục) + cột rời đi riêng bên dưới, cùng trục thời gian — không gộp 2 thang vào 1. */
function AccountingCharts({ data, word }: { data: AccountingData; word: string }) {
  const title = (key: string) =>
    `${periodTitle(key, data.unit)}${key === data.current ? ' (đang chạy)' : ''}`;
  return (
    <div className="flex flex-col gap-5">
      <MultiColumnChart
        mode="stack"
        series={ACTIVE_SERIES}
        label={`Người hoạt động theo ${word}`}
        data={data.periods.map((p, i) => ({
          key: p.key,
          tick: periodTick(p.key, data.unit, i === 0),
          title: title(p.key),
          values: { retained: p.retained, resurrected: p.resurrected, newUsers: p.newUsers },
          extra: [
            `Tổng ${num(p.active)} người hoạt động`,
            `Rời đi ${num(p.churned)} · tỉ số ${p.quickRatio ?? '—'}`,
          ],
        }))}
      />
      <div>
        <h3 className="mb-2 text-xs font-semibold text-stone-700">Rời đi mỗi {word}</h3>
        <ColumnChart
          height="h-24"
          label={`Người rời đi theo ${word}`}
          data={data.periods.map((p, i) => ({
            key: p.key,
            tick: periodTick(p.key, data.unit, i === 0),
            value: p.churned,
            title: title(p.key),
            lines: [
              `${num(p.churned)} người rời đi`,
              `Quay lại + mới: ${num(p.resurrected + p.newUsers)}`,
            ],
          }))}
        />
      </div>
    </div>
  );
}

function AccountingTable({ data }: { data: AccountingData }) {
  const head = ['Hoạt động', 'Mới', 'Quay lại', 'Ở lại', 'Rời đi', 'Tỉ số'];
  return (
    <details className="text-xs">
      <summary className="text-primary cursor-pointer font-semibold">Xem bảng số</summary>
      <table className="mt-2 w-full text-left tabular-nums">
        <thead className="text-stone-600">
          <tr className="border-b border-stone-200">
            <th className="py-1.5 font-medium">Kỳ</th>
            {head.map((h) => (
              <th key={h} className="py-1.5 text-right font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...data.periods].reverse().map((p) => (
            <tr key={p.key} className="border-b border-stone-100 text-stone-900 last:border-0">
              <td className="py-1.5 text-stone-800">
                {periodTitle(p.key, data.unit)}
                {p.key === data.current ? ' (đang chạy)' : ''}
              </td>
              {[p.active, p.newUsers, p.resurrected, p.retained, p.churned].map((v, i) => (
                <td key={i} className="py-1.5 text-right">
                  {num(v)}
                </td>
              ))}
              <td className="py-1.5 text-right">{p.quickRatio ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
