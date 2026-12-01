'use client';

import Link from 'next/link';

import { ReportPanel } from '../../_components/report-panel';

import { ScopeTag } from './chapter';

import { BlockBody } from '@/app/(dashboard)/analytics/product/_components/block-body';
import { useGrowthBlock, type AreaDensityData, type AreaDensityRow } from '@/hooks/useGrowthHealth';
import { durationText, percent } from '@/lib/growth-health-format';

const num = (value: number) => value.toLocaleString('vi-VN');

const COLUMNS = [
  'Khu',
  'Cư dân có Nhà',
  'Có mở app',
  'Thâm nhập',
  'Bài / ngày',
  'Được phản hồi < 1 giờ',
  'Tới bình luận đầu',
];

// Độ đặc từng khu (so sánh các khu đang bật, 30 ngày gần nhất): đủ người, đủ bài, bài có người đáp nhanh thì khu mới
// "sống" — căn cứ quyết định mở thêm khu. Không theo bộ lọc khu / tuần / tháng ở trên.
export function AreaDensityPanel() {
  const state = useGrowthBlock<AreaDensityData>('area-density');
  return (
    <ReportPanel
      flush
      title="Độ đặc từng khu"
      aside={<ScopeTag>Mọi khu đang bật · 30 ngày</ScopeTag>}
      description="30 ngày gần nhất, các khu đang bật. Cư dân = người có Nhà trong bán kính (không tính cộng tác viên). Thâm nhập = cư dân có mở app / số dân ước tính (nhập ở Khu vực thí điểm). Phản hồi = bình luận đầu tiên của người khác."
    >
      <BlockBody state={state} rows={4}>
        {(data) =>
          data.areas.length === 0 ? (
            <p className="px-5 pb-5 text-sm text-stone-600">Chưa có khu thí điểm nào đang bật.</p>
          ) : (
            <div className="overflow-x-auto px-5 pb-5">
              <table className="w-full min-w-[760px] text-left text-sm tabular-nums">
                <thead className="text-xs text-stone-600">
                  <tr className="border-b border-stone-200">
                    {COLUMNS.map((c, i) => (
                      <th
                        key={c}
                        scope="col"
                        className={i === 0 ? 'py-2 font-medium' : 'py-2 text-right font-medium'}
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.areas.map((area) => (
                    <AreaRow key={area.id} area={area} />
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </BlockBody>
    </ReportPanel>
  );
}

function AreaRow({ area }: { area: AreaDensityRow }) {
  return (
    <tr className="border-b border-stone-100 text-stone-900 last:border-0">
      <th scope="row" className="py-2 font-medium">
        {area.name}
        <span className="block text-xs font-normal text-stone-500">
          bán kính {area.radiusKm.toLocaleString('vi-VN')} km
        </span>
      </th>
      <td className="py-2 text-right">{num(area.residents)}</td>
      <td className="py-2 text-right">
        {num(area.activeResidents)}{' '}
        <span className="text-xs text-stone-500">({percent(area.activeShare)})</span>
        <MiniBar rate={area.activeShare} />
      </td>
      <td className="py-2 text-right">
        {area.estimatedResidents ? (
          <>
            {percent(area.penetration)}{' '}
            <span className="text-xs text-stone-500">/ {num(area.estimatedResidents)} dân</span>
          </>
        ) : (
          <Link
            href="/content-ops/e2"
            className="text-primary text-xs font-semibold hover:underline"
          >
            Nhập số dân
          </Link>
        )}
      </td>
      <td className="py-2 text-right">{area.postsPerDay.toLocaleString('vi-VN')}</td>
      <td className="py-2 text-right">
        {percent(area.replied1hRate)}
        <MiniBar rate={area.replied1hRate} />
      </td>
      <td className="py-2 text-right">{durationText(area.medianReplyMinutes)}</td>
    </tr>
  );
}

/** Thanh nhỏ dưới số tỉ lệ — so nhanh giữa các khu khi đọc dọc cột. */
function MiniBar({ rate }: { rate: number | null }) {
  if (rate === null) return null;
  return (
    <span aria-hidden="true" className="ml-auto mt-1 block h-1 w-20 rounded-full bg-stone-100">
      <span
        className="block h-full rounded-full bg-[#b5305a]"
        style={{ width: `${Math.min(100, rate * 100)}%` }}
      />
    </span>
  );
}
