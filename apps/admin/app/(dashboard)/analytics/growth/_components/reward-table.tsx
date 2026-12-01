import { factor, money, num } from './reward-format';

import type { RewardsData } from '@/hooks/useGrowthHealth';
import { percent, periodTitle } from '@/lib/growth-health-format';

const HEAD = [
  'Tháng',
  'Người mới',
  'Hoạt động',
  'Tổng chi',
  'Chi / người mới',
  'Chi / người hoạt động',
  'Qua mã mời',
  'Hệ số lan truyền',
  'Giữ chân: bật kiếm tiền',
  'Không bật',
];
const TD = 'py-1.5 text-right';

/** Bảng số đầy đủ 6 tháng (mới nhất trên cùng) — mở bằng "Xem bảng số". */
export function RewardTable({ data }: { data: RewardsData }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] text-left text-xs tabular-nums">
        <thead className="text-stone-600">
          <tr className="border-b border-stone-200">
            {HEAD.map((h, i) => (
              <th
                key={h}
                scope="col"
                className={i === 0 ? 'py-1.5 font-medium' : `${TD} font-medium`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...data.months].reverse().map((m) => (
            <tr key={m.key} className="border-b border-stone-100 text-stone-900 last:border-0">
              <th scope="row" className="py-1.5 font-medium text-stone-800">
                {periodTitle(m.key, 'month')}
                {m.key === data.current ? ' (đang chạy)' : ''}
              </th>
              <td className={TD}>{num(m.newUsers)}</td>
              <td className={TD}>{num(m.activeUsers)}</td>
              <td className={TD}>
                {money(m.totalCost)}
                {m.operatingCost === null ? <span className="text-stone-500">*</span> : null}
              </td>
              <td className={TD}>{money(m.costPerNewUser)}</td>
              <td className={TD}>{money(m.costPerActiveUser)}</td>
              <td className={TD}>
                {num(m.referralSignups)}{' '}
                <span className="text-stone-500">({percent(m.referralShare)})</span>
              </td>
              <td className={TD}>{factor(m.viralFactor)}</td>
              <td className={TD}>{percent(m.earnRetention)}</td>
              <td className={TD}>{percent(m.otherRetention)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-stone-600">
        * Tháng chưa nhập chi phí vận hành ở G8 — tổng chi chỉ gồm tiền thưởng.
      </p>
    </div>
  );
}
