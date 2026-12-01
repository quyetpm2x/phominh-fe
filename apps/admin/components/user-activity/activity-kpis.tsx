import { cn } from '@pho-minh/ui';

import type { UserActivityOverview } from '@/hooks/useUserActivityOverview';
import { delta, durationLabel, type DeltaTone } from '@/lib/user-activity-format';

const num = (value: number, digits = 0) =>
  value.toLocaleString('vi-VN', { maximumFractionDigits: digits });

const BADGE: Record<DeltaTone, string> = {
  up: 'bg-admin-green-soft text-admin-green',
  down: 'bg-admin-red-soft text-admin-red-text',
  flat: 'bg-stone-100 text-stone-700',
  none: 'bg-stone-100 text-stone-700',
};
const ARROW: Record<DeltaTone, string> = { up: '▲ ', down: '▼ ', flat: '', none: '' };

interface Kpi {
  label: string;
  value: string;
  /** Số kỳ trước (đã định dạng) + hướng thay đổi; null = không so. */
  compare: { previous: string; change: ReturnType<typeof delta> } | null;
  hint: string;
}

// Hàng chỉ số chính: số lớn, ngay dưới là thay đổi so với kỳ liền trước (kèm số kỳ trước để biết +200% là từ đâu ra),
// cuối là 1 dòng ngữ cảnh. Tăng/giảm chỉ là hướng, không phải tốt/xấu tuyệt đối.
export function ActivityKpis({ data, days }: { data: UserActivityOverview; days: number }) {
  const items = buildKpis(data);
  return (
    <dl className="grid grid-cols-1 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="-ml-px -mt-px flex flex-col border-l border-t border-stone-200 px-5 py-4"
        >
          <dt className="text-sm text-stone-600">{item.label}</dt>
          <dd className="mt-1.5 text-3xl font-semibold tabular-nums tracking-tight text-stone-900">
            {item.value}
          </dd>
          <dd className="mt-2 flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-600">
            {item.compare ? (
              <>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 font-semibold tabular-nums',
                    BADGE[item.compare.change.tone],
                  )}
                >
                  {ARROW[item.compare.change.tone]}
                  {item.compare.change.text}
                </span>
                <span>
                  so với {days} ngày trước ({item.compare.previous})
                </span>
              </>
            ) : (
              <span>Cộng mọi lượt trong kỳ</span>
            )}
          </dd>
          <dd className="mt-3 border-t border-stone-100 pt-2.5 text-xs text-stone-700">
            {item.hint}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function buildKpis(data: UserActivityOverview): Kpi[] {
  const prev = data.previous;
  const users = Math.max(1, data.activeUserCount);
  return [
    {
      label: 'Người hoạt động',
      value: num(data.activeUserCount),
      compare: {
        previous: num(prev.activeUserCount),
        change: delta(data.activeUserCount, prev.activeUserCount),
      },
      hint: `Trong đó ${num(data.newActiveUsers)} người mới đăng ký`,
    },
    {
      label: 'Lượt mở app',
      value: num(data.totalSessions),
      compare: {
        previous: num(prev.totalSessions),
        change: delta(data.totalSessions, prev.totalSessions),
      },
      hint: `Trung bình ${num(data.totalSessions / users, 1)} lượt mỗi người`,
    },
    {
      label: 'Thời lượng trung bình mỗi lượt',
      value: durationLabel(data.avgSessionMinutes),
      compare: {
        previous: durationLabel(prev.avgSessionMinutes),
        change: delta(data.avgSessionMinutes, prev.avgSessionMinutes),
      },
      hint:
        data.medianSessionMinutes === null
          ? 'Chưa có lượt nào đã đóng'
          : `Một nửa số lượt dưới ${durationLabel(data.medianSessionMinutes)} (${data.medianSampleDays} ngày cuối kỳ)`,
    },
    {
      label: 'Tổng thời gian dùng app',
      value: durationLabel(data.totalMinutes),
      compare: null,
      hint: `Trung bình ${durationLabel(data.totalMinutes / users)} mỗi người`,
    },
  ];
}
