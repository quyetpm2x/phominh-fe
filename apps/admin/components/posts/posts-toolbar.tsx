'use client';

import { cn } from '@pho-minh/ui';

import { LoadingButton, SkeletonBlock } from '@/components/admin-loading';
import { AdminSelect } from '@/components/admin-select';
import { ClearFiltersButton } from '@/components/clear-filters-button';
import { SearchInput } from '@/components/search-input';
import { TabIndicator } from '@/components/tab-indicator';
import type { PostFilters as AdminPostFilters } from '@/lib/post-list';
import { POST_TOPIC_LABELS } from '@/lib/post-topics';

const STATUS_TABS = [
  { value: '', label: 'Tất cả' },
  { value: 'active', label: 'Đang hiện' },
  { value: 'removed', label: 'Đã gỡ' },
  { value: 'expired', label: 'Hết hạn' },
];

const withAll = (label: string, options: Record<string, string>) => [
  { value: '', label },
  ...Object.entries(options).map(([value, text]) => ({ value, label: text })),
];

const TYPE_OPTIONS = withAll('Mọi loại bài', {
  life: 'Bài thường',
  poll: 'Khảo sát',
  event: 'Sự kiện',
});
const TOPIC_OPTIONS = withAll('Mọi chủ đề', POST_TOPIC_LABELS);
const DISPLAY_OPTIONS = withAll('Tên thật & ẩn danh', {
  real_name: 'Tên thật',
  nickname: 'Ẩn danh (biệt danh)',
});

// Đầu bảng J1: trạng thái là tab (lọc hay dùng nhất), loại / chủ đề / tên hiển thị gọn 1 hàng, tìm theo nội dung.
export function PostsToolbar(props: {
  value: AdminPostFilters;
  /** "504 bài đăng" / "khoảng 1,2 triệu bài đăng" — trống khi đang tải. */
  totalText: string;
  /** Chưa có trang nào để hiện (không tính lúc lỗi) → khung xương thay cho tổng số bài. */
  loading: boolean;
  /** "Cập nhật lúc 14:05". */
  fetchedText: string;
  refreshing: boolean;
  onReload: () => void;
  onChange: (filters: AdminPostFilters) => void;
}) {
  const { value, onChange } = props;
  const set = (patch: AdminPostFilters) => onChange({ ...value, ...patch });
  const extraFilters = [value.postType, value.topic, value.displayMode, value.search].some(Boolean);
  return (
    <div className="border-b border-stone-200">
      <div className="flex flex-wrap items-end justify-between gap-x-6 px-5 pt-2">
        <StatusTabs value={value.status ?? ''} onPick={(status) => set({ status })} />
        <ListStatus
          totalText={props.totalText}
          loading={props.loading}
          fetchedText={props.fetchedText}
          refreshing={props.refreshing}
          onReload={props.onReload}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 px-5 py-3">
        <SearchInput
          value={value.search ?? ''}
          onSearch={(search) => set({ search })}
          label="Tìm nội dung bài"
          placeholder="Tìm nội dung bài đăng (không cần gõ dấu)…"
          maxLength={200}
        />
        <AdminSelect
          size="sm"
          ariaLabel="Loại bài"
          value={value.postType ?? ''}
          onChange={(postType) => set({ postType })}
          options={TYPE_OPTIONS}
        />
        <AdminSelect
          size="sm"
          ariaLabel="Chủ đề"
          value={value.topic ?? ''}
          onChange={(topic) => set({ topic })}
          options={TOPIC_OPTIONS}
        />
        <AdminSelect
          size="sm"
          ariaLabel="Tên hiển thị"
          value={value.displayMode ?? ''}
          onChange={(displayMode) => set({ displayMode })}
          options={DISPLAY_OPTIONS}
        />
        {extraFilters ? (
          <ClearFiltersButton onClear={() => onChange({ status: value.status })} />
        ) : null}
      </div>
    </div>
  );
}

function ListStatus(props: {
  totalText: string;
  loading: boolean;
  fetchedText: string;
  refreshing: boolean;
  onReload: () => void;
}) {
  return (
    <div className="flex items-center gap-3 pb-2 text-xs tabular-nums text-stone-600">
      {props.loading ? (
        <>
          <SkeletonBlock label="Đang tải tổng số bài" className="h-4 w-24" />
          <SkeletonBlock label="" className="hidden h-4 w-28 sm:inline-block" />
        </>
      ) : (
        <>
          <span className="font-medium text-stone-800">{props.totalText}</span>
          <span className="hidden sm:inline">{props.fetchedText}</span>
        </>
      )}
      <LoadingButton
        type="button"
        loading={props.refreshing}
        onClick={props.onReload}
        className="rounded-md border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50"
      >
        Tải lại
      </LoadingButton>
    </div>
  );
}

function StatusTabs({ value, onPick }: { value: string; onPick: (status: string) => void }) {
  return (
    <div role="tablist" aria-label="Trạng thái bài" className="relative -mb-px flex gap-1">
      <TabIndicator />
      {STATUS_TABS.map((tab) => {
        const active = value === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onPick(tab.value)}
            className={cn(
              'whitespace-nowrap border-b-2 px-3 py-2.5 text-sm',
              active
                ? 'border-primary text-primary font-semibold'
                : 'border-transparent text-stone-600 hover:border-stone-300 hover:text-stone-900',
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
