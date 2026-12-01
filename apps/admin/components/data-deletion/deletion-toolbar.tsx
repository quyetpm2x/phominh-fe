'use client';

import { cn } from '@pho-minh/ui';

import { SkeletonBlock } from '@/components/admin-loading';
import { SearchInput } from '@/components/search-input';
import { TabIndicator } from '@/components/tab-indicator';
import type { DataDeletionState } from '@/hooks/useDataDeletions';
import { URGENCY_LABEL, type Urgency, type UrgencyFilter } from '@/lib/data-deletion-format';

const DOT: Record<Urgency, string> = {
  overdue: 'bg-admin-red',
  soon: 'bg-admin-amber',
  grace: 'bg-stone-400',
};

// Đầu bảng F2: tab mức gấp kèm số lượng (bên trái) + ô tìm tên/SĐT (bên phải, gọi server khi ngừng gõ), cùng 1 hàng.
export function DeletionToolbar({ state }: { state: DataDeletionState }) {
  const tabs: { value: UrgencyFilter; label: string; count: number }[] = [
    { value: 'all', label: 'Tất cả', count: state.all },
    ...(Object.keys(URGENCY_LABEL) as Urgency[]).map((key) => ({
      value: key,
      label: URGENCY_LABEL[key],
      count: state.counts[key],
    })),
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-stone-200 px-2 sm:pr-4">
      <div
        role="group"
        aria-label="Lọc theo mức gấp"
        className="relative flex gap-1 overflow-x-auto"
      >
        <TabIndicator />
        {tabs.map((tab) => {
          const selected = tab.value === state.filters.urgency;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={selected}
              onClick={() => state.setFilters({ urgency: tab.value })}
              className={cn(
                'flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm transition-colors',
                selected
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent text-stone-700 hover:text-stone-900',
              )}
            >
              {tab.value !== 'all' ? (
                <span aria-hidden="true" className={cn('size-2 rounded-full', DOT[tab.value])} />
              ) : null}
              {tab.label}
              <TabCount state={state} count={tab.count} selected={selected} />
            </button>
          );
        })}
      </div>
      <SearchInput
        value={state.filters.search}
        onSearch={(search) => state.setFilters({ search })}
        label="Tìm yêu cầu xoá"
        placeholder="Tìm theo tên hoặc số điện thoại…"
        className="mb-2 w-full flex-none sm:mb-0 sm:ml-auto sm:w-72"
      />
    </div>
  );
}

/** Số cạnh tab. Hook trả 0 khi chưa có dữ liệu → đang tải thì khung xương thay số, không hiện 0 giả. */
function TabCount(props: { state: DataDeletionState; count: number; selected: boolean }) {
  if (!props.state.loaded) {
    return props.state.error ? null : <SkeletonBlock label="" className="h-4 w-6 rounded-full" />;
  }
  return (
    <span
      className={cn(
        'rounded-full px-1.5 text-xs tabular-nums',
        props.selected ? 'bg-primary-soft-100 text-primary' : 'bg-stone-100 text-stone-600',
      )}
    >
      {props.count.toLocaleString('vi-VN')}
    </span>
  );
}
