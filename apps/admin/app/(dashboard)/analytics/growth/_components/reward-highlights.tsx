import { factor, money, num } from './reward-format';

import type { RewardMonth } from '@/hooks/useGrowthHealth';
import { SERIES_COLORS } from '@/lib/chart-palette';
import { percent, periodTitle } from '@/lib/growth-health-format';

const TILE = 'flex flex-col gap-1 rounded-lg border border-stone-200/70 bg-stone-50/70 px-4 py-3';

/** 3 số chốt của tháng trọn gần nhất — mỗi ô: tên, số lớn, 1 dòng giải thích số đó từ đâu ra. */
export function RewardHighlights({ month }: { month: RewardMonth | undefined }) {
  if (!month) return null;
  return (
    <section aria-label="Số chốt tháng trọn gần nhất">
      <p className="mb-2 text-xs font-semibold text-stone-700">
        {periodTitle(month.key, 'month')}
        <span className="font-normal text-stone-500"> · tháng trọn gần nhất</span>
      </p>
      <dl className="grid gap-3 sm:grid-cols-3">
        <div className={TILE}>
          <dt className="text-xs text-stone-600">Chi cho mỗi người mới</dt>
          <dd className="text-xl font-semibold tabular-nums text-stone-900">
            {money(month.costPerNewUser ?? 0)}
          </dd>
          <dd className="text-xs text-stone-600">{costNote(month)}</dd>
        </div>
        <div className={TILE}>
          <dt className="text-xs text-stone-600">Hệ số lan truyền</dt>
          <dd className="text-xl font-semibold tabular-nums text-stone-900">
            {factor(month.viralFactor)}
          </dd>
          <dd className="text-xs text-stone-600">
            {num(month.referralSignups)} người qua mã mời · {percent(month.referralShare)} người mới
          </dd>
        </div>
        <RetentionTile month={month} />
      </dl>
    </section>
  );
}

function costNote(month: RewardMonth): string {
  if (month.totalCost === 0) return 'Chưa phát thưởng và chưa nhập chi phí vận hành (G8)';
  if (month.operatingCost === null)
    return `Tổng chi ${money(month.totalCost)} · chỉ tính thưởng, chưa nhập G8`;
  return `Tổng chi ${money(month.totalCost)} (thưởng + vận hành)`;
}

/** So 2 nhóm cạnh nhau thay vì "x% / y%" — nhóm nào chưa có ai thì ghi rõ thay cho dấu gạch. */
function RetentionTile({ month }: { month: RewardMonth }) {
  const rows = [
    {
      label: 'Bật kiếm tiền',
      rate: month.earnRetention,
      base: month.earnBase,
      color: SERIES_COLORS[0],
    },
    {
      label: 'Không bật',
      rate: month.otherRetention,
      base: month.otherBase,
      color: SERIES_COLORS[2],
    },
  ];
  return (
    <div className={TILE}>
      <dt className="text-xs text-stone-600">Giữ chân từ tháng trước</dt>
      {rows.map((row) => (
        <dd key={row.label} className="flex items-baseline justify-between gap-3 text-sm">
          <span className="flex items-center gap-1.5 text-stone-700">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-sm"
              style={{ background: row.color }}
            />
            {row.label}
          </span>
          {row.rate === null ? (
            <span className="text-xs text-stone-500">chưa đủ dữ liệu</span>
          ) : (
            <span className="tabular-nums">
              <span className="text-base font-semibold text-stone-900">{percent(row.rate)}</span>
              <span className="text-xs text-stone-500"> của {num(row.base)} người</span>
            </span>
          )}
        </dd>
      ))}
    </div>
  );
}
