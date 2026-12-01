'use client';

import { cn } from '@pho-minh/ui';

import { ReportPanel } from '../../_components/report-panel';

import { BlockBody } from '@/app/(dashboard)/analytics/product/_components/block-body';
import { LineChart } from '@/components/charts/line-chart';
import { Headline } from '@/components/user-activity/trends/headline';
import { useGrowthBlock, type CohortData } from '@/hooks/useGrowthHealth';
import {
  heatLevel,
  percent,
  periodTick,
  periodTitle,
  pooledRate,
} from '@/lib/growth-health-format';

const num = (value: number) => value.toLocaleString('vi-VN');

// Bậc màu 1 sắc rượu vang, nhạt → đậm theo tỉ lệ; 2 bậc đậm dùng chữ trắng.
const HEAT = [
  'bg-stone-50 text-stone-400',
  'bg-[#FBEAF0] text-stone-800',
  'bg-[#F4C9D7] text-stone-900',
  'bg-[#E595AF] text-stone-900',
  'bg-[#C24366] text-white',
  'bg-[#881144] text-white',
];

// Giữ chân theo đợt đăng ký: hàng = đợt, cột = số tuần / tháng sau khi đăng ký; ô = % người của đợt có mở app trong kỳ
// đó. Đường tỉ lệ đi ngang (không tụt về 0) là dấu hiệu sản phẩm giữ được người.
export function CohortPanel({ filter }: { filter: Record<string, string> }) {
  const state = useGrowthBlock<CohortData>('cohorts', filter);
  const word = filter.unit === 'month' ? 'tháng' : 'tuần';
  const second = state.data ? pooledRate(state.data.cohorts, 1) : null;
  return (
    <ReportPanel
      flush
      title="Giữ chân theo đợt đăng ký"
      description={`Mỗi hàng là nhóm người đăng ký cùng ${word}; ô thứ k = % người của nhóm có mở app ở ${word} thứ k sau khi đăng ký (cột 0 = chính ${word} đăng ký). Ô viền nét đứt rơi vào ${word} đang chạy.`}
      aside={
        <Headline
          loading={state.loading}
          value={percent(second)}
          caption={`quay lại ${word} kế tiếp (gộp các đợt)`}
        />
      }
    >
      <BlockBody state={state} rows={6}>
        {(data) => (
          <div className="flex flex-col gap-5">
            <RetentionCurve data={data} word={word} />
            <CohortTable data={data} word={word} />
          </div>
        )}
      </BlockBody>
    </ReportPanel>
  );
}

/** Đường giữ chân trung bình: % quay lại ở kỳ thứ k (gộp các đợt đã đi hết kỳ đó). Đi ngang = giữ được người. */
function RetentionCurve({ data, word }: { data: CohortData; word: string }) {
  const points = Array.from({ length: data.cohorts.length - 1 }, (_, i) => i + 1)
    .map((k) => ({ k, rate: pooledRate(data.cohorts, k) }))
    .filter((p): p is { k: number; rate: number } => p.rate !== null);
  if (points.length < 2) return null;
  return (
    <div className="px-5">
      <h3 className="mb-2 text-xs font-semibold text-stone-700">
        Đường giữ chân trung bình — đi ngang là tốt, tụt về 0 là mất người
      </h3>
      <LineChart
        height="h-40"
        label={`% quay lại theo số ${word} sau đăng ký`}
        data={points.map((p) => ({
          key: p.k,
          tick: `${p.k}`,
          value: Math.round(p.rate * 100),
          title: `${word} thứ ${p.k} sau đăng ký`,
          lines: [`${percent(p.rate)} người quay lại (gộp các đợt)`],
        }))}
      />
    </div>
  );
}

function CohortTable({ data, word }: { data: CohortData; word: string }) {
  const columns = data.cohorts.length;
  return (
    <div className="overflow-x-auto px-5 pb-5">
      <table className="w-full min-w-[720px] border-separate border-spacing-[2px] text-xs tabular-nums">
        <thead className="text-stone-600">
          <tr>
            <th scope="col" className="pb-1 pr-2 text-left font-medium">
              Đợt đăng ký
            </th>
            <th scope="col" className="pb-1 pr-2 text-right font-medium">
              Số người
            </th>
            {Array.from({ length: columns }, (_, k) => (
              <th key={k} scope="col" className="pb-1 text-center font-medium">
                {k === 0 ? `${word} 0` : k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...data.cohorts].reverse().map((line) => {
            const index = data.cohorts.indexOf(line);
            return (
              <tr key={line.key}>
                <th
                  scope="row"
                  className="whitespace-nowrap pr-2 text-left font-medium text-stone-800"
                  title={periodTitle(line.key, data.unit)}
                >
                  {data.unit === 'week'
                    ? `Tuần ${periodTick(line.key, 'week')}`
                    : periodTitle(line.key, 'month')}
                </th>
                <td className="pr-2 text-right text-stone-900">{num(line.size)}</td>
                {line.rates.map((rate, k) => (
                  <CohortCell
                    key={k}
                    rate={rate}
                    users={line.users[k] ?? null}
                    size={line.size}
                    current={index + k === columns - 1}
                  />
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CohortCell(props: {
  rate: number | null;
  users: number | null;
  size: number;
  current: boolean;
}) {
  if (props.users === null) return <td aria-hidden="true" />;
  return (
    <td
      title={`${num(props.users)} / ${num(props.size)} người`}
      className={cn(
        'h-8 min-w-11 rounded-[4px] text-center',
        HEAT[heatLevel(props.rate)],
        props.current && 'outline-dashed outline-1 -outline-offset-2 outline-stone-500',
      )}
    >
      {props.size === 0 ? '—' : percent(props.rate)}
    </td>
  );
}
