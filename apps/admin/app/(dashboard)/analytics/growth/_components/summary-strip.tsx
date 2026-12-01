'use client';

import type { ChapterId } from './chapter';

import { SkeletonBlock } from '@/components/admin-loading';
import {
  useGrowthBlock,
  type AccountingData,
  type ActivationData,
  type CohortData,
  type ContentSourceData,
  type EngagementData,
  type RewardsData,
} from '@/hooks/useGrowthHealth';
import { percent, pooledRate, pooledShare, shareAtLeast } from '@/lib/growth-health-format';

const num = (value: number) => value.toLocaleString('vi-VN');

interface Tile {
  label: string;
  value: string;
  /** Khối nguồn của ô chưa tải xong lần đầu → khung xương thay cho "—". */
  loading: boolean;
  caption: string;
  chapter: ChapterId;
}

/** Tỉ lệ kích hoạt gộp mọi đợt đăng ký (theo số người đã đủ 7 ngày). */
const activatedShare = (data: ActivationData) =>
  pooledShare(data.cohorts.map((c) => ({ eligible: c.eligible, rate: c.activatedRate })));

/** Kỳ trọn gần nhất (bỏ kỳ đang chạy). */
const lastDone = <T,>(list: readonly T[] | undefined) => list?.[list.length - 2];

// Dải số chốt đầu trang — đọc 6 số là nắm tình hình; bấm 1 ô nhảy tới chương chi tiết. Dùng chung request với các khối
// bên dưới (cùng đường dẫn → không gọi API thêm).
function useSummaryTiles(filter: Record<string, string>): Tile[] {
  const area = filter.areaId ? { areaId: filter.areaId } : undefined;
  const accounting = useGrowthBlock<AccountingData>('accounting', filter);
  const cohorts = useGrowthBlock<CohortData>('cohorts', filter);
  const activation = useGrowthBlock<ActivationData>('activation', filter);
  const engagement = useGrowthBlock<EngagementData>('engagement', area);
  const content = useGrowthBlock<ContentSourceData>('content-source', filter);
  const rewards = useGrowthBlock<RewardsData>('rewards');
  const word = filter.unit === 'month' ? 'tháng' : 'tuần';
  const done = lastDone(accounting.data?.periods);
  const cost = lastDone(rewards.data?.months)?.costPerNewUser ?? null;
  return [
    {
      label: 'Tỉ số tăng trưởng',
      value: done?.quickRatio == null ? '—' : String(done.quickRatio).replace('.', ','),
      loading: accounting.loading,
      caption: `(mới + quay lại) / rời đi · ${word} trước`,
      chapter: 'tang-truong',
    },
    {
      label: `Quay lại ${word} kế tiếp`,
      value: percent(cohorts.data ? pooledRate(cohorts.data.cohorts, 1) : null),
      loading: cohorts.loading,
      caption: 'gộp các đợt đăng ký',
      chapter: 'tang-truong',
    },
    {
      label: 'Kích hoạt 7 ngày đầu',
      value: percent(activation.data ? activatedShare(activation.data) : null),
      loading: activation.loading,
      caption: 'xem bài + có tương tác',
      chapter: 'tang-truong',
    },
    {
      label: 'Dùng ≥ 4/7 ngày',
      value: percent(engagement.data ? shareAtLeast(engagement.data.days7, 4) : null),
      loading: engagement.loading,
      caption: 'trong người hoạt động 7 ngày',
      chapter: 'gan-bo',
    },
    {
      label: 'Nội dung thật',
      value: percent(lastDone(content.data?.periods)?.organicShare ?? null),
      loading: content.loading,
      caption: `không tính CTV, bài mồi · ${word} trước`,
      chapter: 'gan-bo',
    },
    {
      label: 'Chi / người mới',
      value: cost === null ? '—' : `${num(cost)}đ`,
      loading: rewards.loading,
      caption: 'tháng trước · thưởng + vận hành',
      chapter: 'chi-phi',
    },
  ];
}

export function SummaryStrip({ filter }: { filter: Record<string, string> }) {
  const tiles = useSummaryTiles(filter);
  return (
    <ul aria-label="Số chốt" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {tiles.map((tile) => (
        <li key={tile.label}>
          <a
            href={`#${tile.chapter}`}
            className="hover:border-primary/40 block h-full rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-sm"
          >
            <span className="block text-xs text-stone-600">{tile.label}</span>
            <span className="mt-1 block text-2xl font-semibold tabular-nums tracking-tight text-stone-900">
              {tile.loading ? <SkeletonBlock className="h-7 w-16 align-middle" /> : tile.value}
            </span>
            <span className="mt-0.5 block text-[11px] text-stone-500">{tile.caption}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
