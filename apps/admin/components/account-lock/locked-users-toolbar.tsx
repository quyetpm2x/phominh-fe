'use client';

import { SkeletonBlock } from '@/components/admin-loading';
import { AdminSelect } from '@/components/admin-select';
import { ClearFiltersButton } from '@/components/clear-filters-button';
import { MatchCount, ToolbarCard, UnderlineTabs } from '@/components/list-toolbar';
import { SearchInput } from '@/components/search-input';
import {
  LOCK_DURATION_OPTIONS,
  isLockedNarrowed,
  type LockDuration,
  type LockedFilter,
  type LockedFilters,
} from '@/lib/locked-users-query';

const STATUS_LABEL: Record<LockedFilter, string> = {
  all: 'Tất cả',
  restricted: 'Đang hạn chế',
  banned: 'Đã khoá',
};

// Đầu danh sách "Đang bị xử lý" (C5), cùng khuôn với "Yêu cầu rút tiền": hàng trên là tab mức xử lý (kèm số) + tổng số
// khớp; hàng dưới tìm theo tên / SĐT và lọc thời hạn hạn chế (ẩn ở tab "Đã khoá" — khoá không có hạn). Lọc ở server.
export function LockedUsersToolbar(props: {
  filters: LockedFilters;
  /** Số cạnh từng tab; null khi chưa tải xong lần nào (chưa hiện số). */
  counts: Record<LockedFilter, number> | null;
  /** Số tài khoản khớp bộ lọc; null khi chưa có (đang tải / lỗi). */
  total: number | null;
  /** Đang tải trang / bộ lọc → khung xương chỗ tổng số khớp. */
  loading: boolean;
  onChange: (patch: Partial<LockedFilters>) => void;
}) {
  const { filters, onChange } = props;
  return (
    <ToolbarCard
      className="mb-0"
      tabs={
        <UnderlineTabs
          label="Lọc theo mức xử lý"
          tabs={(Object.keys(STATUS_LABEL) as LockedFilter[]).map((value) => ({
            value,
            label: STATUS_LABEL[value],
            // Chưa tải xong lần nào: đang tải → khung xương chỗ số; lỗi → không hiện số.
            count: props.counts ? props.counts[value] : props.loading ? null : undefined,
          }))}
          value={filters.status}
          onChange={(status) => onChange({ status })}
        />
      }
      aside={
        props.total !== null ? (
          <MatchCount count={props.total} unit="tài khoản" />
        ) : props.loading ? (
          <SkeletonBlock label="Đang tải số tài khoản" className="h-4 w-20" />
        ) : null
      }
    >
      <SearchInput
        value={filters.search}
        onSearch={(search) => onChange({ search })}
        label="Tìm trong danh sách đang bị xử lý"
        placeholder="Tên, biệt danh hoặc SĐT (không cần gõ dấu)…"
      />
      {filters.status !== 'banned' ? (
        <AdminSelect
          size="sm"
          ariaLabel="Thời hạn hạn chế"
          className="w-56"
          value={filters.duration}
          onChange={(duration) => onChange({ duration: duration as LockDuration })}
          options={LOCK_DURATION_OPTIONS}
        />
      ) : null}
      {isLockedNarrowed(filters) ? (
        <ClearFiltersButton onClear={() => onChange({ search: '', duration: '' })} />
      ) : null}
    </ToolbarCard>
  );
}
