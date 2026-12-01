'use client';

import { SkeletonBlock } from '@/components/admin-loading';
import { AdminSelect } from '@/components/admin-select';
import { ClearFiltersButton } from '@/components/clear-filters-button';
import { MatchCount, ToolbarCard, UnderlineTabs } from '@/components/list-toolbar';
import { SearchInput } from '@/components/search-input';
import {
  PAYOUT_SOURCE_LABEL,
  PAYOUT_STATUS_LABEL,
  PAYOUT_STATUSES,
  type PayoutFilters,
  type PayoutSource,
  type PayoutStatus,
} from '@/lib/payout-list';

const STATUS_TABS: { value: PayoutStatus | undefined; label: string }[] = [
  ...PAYOUT_STATUSES.map((value) => ({ value, label: PAYOUT_STATUS_LABEL[value] })),
  { value: undefined, label: 'Tất cả' },
];

const SOURCE_OPTIONS = [
  { value: '', label: 'Mọi nguồn tiền' },
  ...Object.entries(PAYOUT_SOURCE_LABEL).map(([value, label]) => ({ value, label })),
];

// Đầu bảng "Yêu cầu rút tiền": hàng trên là tab trạng thái (lọc hay dùng nhất) + tổng số khớp; hàng dưới tìm theo tên /
// SĐT / chủ tài khoản / mã giao dịch và lọc nguồn tiền. Mọi bộ lọc chạy ở server nên tổng và phân trang luôn đúng.
export function PayoutsToolbar({
  value,
  total,
  loading,
  onChange,
}: {
  value: PayoutFilters;
  /** Số yêu cầu khớp bộ lọc; null khi chưa có (đang tải / lỗi). */
  total: number | null;
  /** Đang tải trang yêu cầu → khung xương chỗ tổng số khớp. */
  loading: boolean;
  onChange: (patch: PayoutFilters) => void;
}) {
  return (
    <ToolbarCard
      tabs={
        <UnderlineTabs
          label="Trạng thái chi hộ"
          tabs={STATUS_TABS}
          value={value.status}
          getKey={(status) => status ?? 'all'}
          onChange={(status) => onChange({ status })}
        />
      }
      aside={
        total !== null ? (
          <MatchCount count={total} unit="yêu cầu" />
        ) : loading ? (
          <SkeletonBlock label="Đang tải số yêu cầu" className="h-4 w-20" />
        ) : null
      }
    >
      <SearchInput
        value={value.search ?? ''}
        onSearch={(search) => onChange({ search })}
        label="Tìm yêu cầu rút tiền"
        placeholder="Tên, SĐT, chủ tài khoản hoặc mã giao dịch…"
      />
      <AdminSelect
        size="sm"
        ariaLabel="Nguồn tiền"
        className="w-48"
        value={value.source ?? ''}
        onChange={(source) =>
          onChange({ source: (source || undefined) as PayoutSource | undefined })
        }
        options={SOURCE_OPTIONS}
      />
      {value.search || value.source ? (
        <ClearFiltersButton onClear={() => onChange({ search: undefined, source: undefined })} />
      ) : null}
    </ToolbarCard>
  );
}
