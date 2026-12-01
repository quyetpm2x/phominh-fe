'use client';

import { ReportPanel } from '../../_components/report-panel';

import { ScopeTag } from './chapter';
import { RewardCharts } from './reward-charts';
import { RewardHighlights } from './reward-highlights';
import { RewardTable } from './reward-table';

import { BlockBody } from '@/app/(dashboard)/analytics/product/_components/block-body';
import { useGrowthBlock, type RewardsData } from '@/hooks/useGrowthHealth';

const DEFINITIONS = [
  ['Tổng chi', 'tiền thưởng đã cộng ví (bảng xếp hạng + giới thiệu) + chi phí vận hành nhập ở G8.'],
  ['Hệ số lan truyền', '≈ số người đăng ký qua mã mời ÷ số người hoạt động trong tháng.'],
  ['Giữ chân sang tháng', '% người có mở app tháng trước và mở lại trong tháng này.'],
] as const;

// Hiệu quả thưởng & giới thiệu (6 tháng, toàn hệ thống): tiền bỏ ra (thưởng + chi phí vận hành nhập ở G8) đổi được bao
// nhiêu người mới / người hoạt động; mã mời kéo được bao nhiêu người; người bật "Kiếm tiền" có ở lại tốt hơn không —
// nếu không thì người dùng ở lại vì tiền chứ không vì sản phẩm. Mô tả ngắn ở đầu; cách tính từng số nằm cùng bảng số.
export function RewardsPanel() {
  const state = useGrowthBlock<RewardsData>('rewards');
  return (
    <ReportPanel
      flush
      title="Hiệu quả thưởng & giới thiệu"
      aside={<ScopeTag>Toàn hệ thống · theo tháng</ScopeTag>}
      description="Tiền thưởng và chi phí đổi được bao nhiêu người mới, mã mời kéo về bao nhiêu người, và người bật Kiếm tiền có ở lại tốt hơn không. Không tính cộng tác viên."
    >
      <BlockBody state={state} rows={4}>
        {(data) => (
          <div className="flex flex-col gap-6 px-5 pb-5">
            <RewardHighlights month={data.months[data.months.length - 2]} />
            <RewardCharts data={data} />
            <details className="border-t border-stone-100 pt-3 text-xs">
              <summary className="text-primary cursor-pointer font-semibold">
                Xem bảng số & cách tính
              </summary>
              <div className="mt-3 flex flex-col gap-3">
                <RewardTable data={data} />
                <dl className="grid gap-1 text-stone-600">
                  {DEFINITIONS.map(([term, text]) => (
                    <div key={term}>
                      <dt className="inline font-semibold text-stone-800">{term}</dt>
                      <dd className="inline"> = {text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </details>
          </div>
        )}
      </BlockBody>
    </ReportPanel>
  );
}
