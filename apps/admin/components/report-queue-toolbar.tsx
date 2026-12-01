'use client';

import { SkeletonBlock } from '@/components/admin-loading';
import { AdminSelect } from '@/components/admin-select';
import { ClearFiltersButton } from '@/components/clear-filters-button';
import { ToolbarCard, UnderlineTabs } from '@/components/list-toolbar';
import { SearchInput } from '@/components/search-input';
import type { ReportStatus } from '@/hooks/useReportQueue';
import {
  EMPTY_REPORT_FILTER,
  isReportFilterActive,
  type ReportFilter,
  type ReportPage,
  reportReasonOptions,
  reportTotalLabel,
} from '@/lib/report-queue';
import { STATUS_LABEL } from '@/lib/reportLabels';

const STATUSES: ReportStatus[] = ['pending', 'reviewed', 'actioned', 'dismissed'];

const STATUS_TABS: { value: ReportStatus | undefined; label: string }[] = [
  ...STATUSES.map((value) => ({ value, label: STATUS_LABEL[value] })),
  { value: undefined, label: 'Tất cả' },
];

// Đầu hàng đợi report B1/B2/B6, cùng khuôn với "Yêu cầu rút tiền": hàng trên là tab trạng thái + số report khớp; hàng dưới
// tìm (chờ ngừng gõ 300ms rồi hỏi server) + lọc lý do. Lựa chọn lý do do server đếm cho tab đang xem.
export function ReportQueueToolbar({
  status,
  onStatus,
  page,
  loading,
  filter,
  onFilter,
}: {
  status: ReportStatus | undefined;
  onStatus: (status: ReportStatus | undefined) => void;
  /** Trang đầu của tab + bộ lọc đang xem; null khi đang tải. */
  page: ReportPage | null;
  /** Chưa có trang nào để hiện (không tính lúc lỗi) → khung xương cho số report + ô lý do. */
  loading: boolean;
  filter: ReportFilter;
  onFilter: (patch: Partial<ReportFilter>) => void;
}) {
  const total = reportTotalLabel(page);
  return (
    <ToolbarCard
      tabs={
        <UnderlineTabs
          label="Lọc theo trạng thái report"
          tabs={STATUS_TABS}
          value={status}
          getKey={(value) => value ?? 'all'}
          onChange={onStatus}
        />
      }
      aside={
        loading ? (
          <SkeletonBlock label="Đang tải số báo cáo" className="h-4 w-24" />
        ) : total ? (
          <span className="tabular-nums">{total}</span>
        ) : null
      }
    >
      <SearchInput
        value={filter.search}
        onSearch={(search) => onFilter({ search })}
        debounce={300}
        label="Tìm trong hàng đợi report"
        placeholder="Lời người báo cáo, hoặc dán mã report / nội dung / người bị báo cáo…"
      />
      <AdminSelect
        size="sm"
        ariaLabel="Lọc theo lý do report"
        className="w-52"
        loading={loading}
        value={filter.reason}
        onChange={(reason) => onFilter({ reason })}
        options={reportReasonOptions(page?.reasons ?? null, filter.reason)}
      />
      {isReportFilterActive(filter) ? (
        <ClearFiltersButton onClear={() => onFilter(EMPTY_REPORT_FILTER)} />
      ) : null}
    </ToolbarCard>
  );
}
