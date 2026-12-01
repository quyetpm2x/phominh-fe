import type * as React from 'react';

import { money, num } from './reward-format';

import { ColumnChart } from '@/components/charts/column-chart';
import { MultiColumnChart } from '@/components/charts/multi-column-chart';
import type { RewardMonth, RewardsData } from '@/hooks/useGrowthHealth';
import { SERIES_COLORS } from '@/lib/chart-palette';
import { periodTick, periodTitle } from '@/lib/growth-health-format';

const HEIGHT = 'h-44';
const RETENTION_SERIES = [
  { id: 'earn', label: 'Bật kiếm tiền', color: SERIES_COLORS[0] },
  { id: 'other', label: 'Không bật', color: SERIES_COLORS[2] },
];
const toPercent = (rate: number | null) => (rate === null ? null : Math.round(rate * 100));

/** Chi / người mới theo tháng (cột) và giữ chân sang tháng của 2 nhóm (cột nhóm, trục 0–100%). 2 biểu đồ cùng khuôn:
 *  tiêu đề + 1 dòng chú thích / chú giải cao bằng nhau → đáy 2 vùng vẽ thẳng hàng. */
export function RewardCharts({ data }: { data: RewardsData }) {
  const title = (m: RewardMonth) =>
    `${periodTitle(m.key, 'month')}${m.key === data.current ? ' (đang chạy, chưa trọn)' : ''}`;
  const noCost = data.months.every((m) => m.totalCost === 0);
  return (
    <div className="grid gap-x-8 gap-y-6 lg:grid-cols-2">
      <ChartBlock title="Chi phí cho mỗi người mới">
        <p className="text-xs text-stone-600">Tổng chi ÷ số người đăng ký mới trong tháng</p>
        {noCost ? (
          <EmptyChart text="6 tháng qua chưa có khoản chi nào: chưa phát thưởng và chưa nhập chi phí vận hành ở G8." />
        ) : (
          <ColumnChart
            label="Chi phí cho mỗi người mới theo tháng"
            height={HEIGHT}
            data={data.months.map((m, i) => ({
              key: m.key,
              tick: periodTick(m.key, 'month', i === 0),
              value: m.costPerNewUser ?? 0,
              title: title(m),
              lines: [
                `${money(m.costPerNewUser)} / người mới`,
                `Tổng chi ${money(m.totalCost)}${m.operatingCost === null ? ' (chỉ thưởng)' : ''}`,
                `${num(m.newUsers)} người mới`,
              ],
            }))}
          />
        )}
      </ChartBlock>
      <ChartBlock title="Giữ chân sang tháng: bật kiếm tiền so với không bật">
        <MultiColumnChart
          mode="group"
          height={HEIGHT}
          max={100}
          unit="%"
          label="Giữ chân sang tháng theo nhóm"
          series={RETENTION_SERIES}
          format={(v) => (v === null ? 'chưa đủ dữ liệu' : `${v}%`)}
          data={data.months.map((m, i) => ({
            key: m.key,
            tick: periodTick(m.key, 'month', i === 0),
            title: title(m),
            values: { earn: toPercent(m.earnRetention), other: toPercent(m.otherRetention) },
            extra: [`Nhóm: ${num(m.earnBase)} bật · ${num(m.otherBase)} không bật`],
          }))}
        />
      </ChartBlock>
    </div>
  );
}

function ChartBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <figure className="flex min-w-0 flex-col gap-3">
      <figcaption className="text-sm font-semibold text-stone-800">{title}</figcaption>
      {children}
    </figure>
  );
}

/** Thay cho biểu đồ toàn cột 0 (trục 0–1 vô nghĩa): cùng chiều cao vùng vẽ + nhãn tháng để 2 biểu đồ vẫn thẳng hàng. */
function EmptyChart({ text }: { text: string }) {
  return (
    <div className="flex h-[12.375rem] items-center justify-center rounded-lg border border-dashed border-stone-300 bg-stone-50/60 px-6 text-center text-sm text-stone-600">
      {text}
    </div>
  );
}
