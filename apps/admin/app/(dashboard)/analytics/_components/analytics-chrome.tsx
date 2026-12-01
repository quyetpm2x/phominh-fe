'use client';

import { cn } from '@pho-minh/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { AdminSelect } from '@/components/admin-select';
import { TabIndicator } from '@/components/tab-indicator';
import { useAdminResource } from '@/hooks/useAdminResource';
import { RANGE_OPTIONS, useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import { PILOT_AREA_OPTIONS_PATH, type PilotAreaOption } from '@/hooks/usePilotAreas';
import { ANALYTICS_PATH, type AnalyticsTab } from '@/lib/nav';

const TABS: readonly { id: AnalyticsTab; label: string }[] = [
  { id: 'G1', label: 'Thấy bài mới' },
  { id: 'G2', label: 'Nội dung' },
  { id: 'G3', label: 'Tăng trưởng' },
  { id: 'G4', label: 'Giữ chân' },
  { id: 'G5', label: 'Tương tác' },
  { id: 'G7', label: 'An toàn' },
  { id: 'G8', label: 'Chi phí' },
];

// Thanh tab (gạch chân) + bộ lọc thật cùng 1 hàng. Chỉ hiện bộ lọc mà tab đó thật sự dùng, để không ai tưởng đang xem
// số đã lọc.
export function AnalyticsChrome({
  current,
  range = false,
  area = false,
  defaultDays,
}: {
  current: AnalyticsTab;
  range?: boolean;
  area?: boolean;
  defaultDays?: number;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-stone-200">
      <TabStrip current={current} />
      {range || area ? (
        <div className="pb-2">
          <AnalyticsFilters range={range} area={area} defaultDays={defaultDays} />
        </div>
      ) : null}
    </div>
  );
}

// Chỉ đổi ?tab=, giữ nguyên days/area để so cùng kỳ, cùng khu giữa các tab.
function TabStrip({ current }: { current: AnalyticsTab }) {
  const params = useSearchParams();
  const hrefFor = (id: AnalyticsTab) => {
    const next = new URLSearchParams(params.toString());
    next.set('tab', id.toLowerCase());
    return `${ANALYTICS_PATH}?${next.toString()}`;
  };
  return (
    <nav aria-label="Nhóm thống kê" className="relative -mb-px flex flex-wrap items-end gap-x-1">
      <TabIndicator />
      {TABS.map(({ id, label }) => (
        <Link
          key={id}
          aria-current={id === current ? 'page' : undefined}
          href={hrefFor(id)}
          className={cn(
            'whitespace-nowrap border-b-2 px-3 py-2.5 text-sm',
            id === current
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-stone-600 hover:border-stone-300 hover:text-stone-900',
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function AnalyticsFilters(props: { range?: boolean; area?: boolean; defaultDays?: number }) {
  const { days, areaId, setDays, setArea } = useAnalyticsFilters(props.defaultDays);
  const {
    data: areas,
    loading: areasLoading,
    error: areasError,
  } = useAdminResource<PilotAreaOption[]>(props.area ? PILOT_AREA_OPTIONS_PATH : null);
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {props.range ? (
        <div
          className="flex gap-0.5 rounded-lg border border-stone-200 bg-stone-50 p-0.5"
          role="group"
          aria-label="Khoảng thời gian"
        >
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === days}
              onClick={() => setDays(option)}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm',
                option === days
                  ? 'bg-white font-semibold text-stone-900 shadow-[0_1px_2px_rgba(36,5,15,0.1)]'
                  : 'text-stone-600 hover:text-stone-900',
              )}
            >
              {option} ngày
            </button>
          ))}
        </div>
      ) : null}
      {props.area ? (
        <AdminSelect
          size="sm"
          ariaLabel="Khu vực"
          className="min-w-44"
          loading={areasLoading && !areas}
          disabled={areasLoading || !!areasError}
          value={areaId}
          onChange={setArea}
          options={[
            {
              value: '',
              label: areasError ? 'Chưa tải được khu vực' : 'Toàn hệ thống',
            },
            ...(areas ?? []).map((item) => ({
              value: item.id,
              label: item.isActive ? item.name : `${item.name} (đã tắt)`,
            })),
          ]}
        />
      ) : null}
    </div>
  );
}
