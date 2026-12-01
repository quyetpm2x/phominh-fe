import * as React from 'react';

import { useAdminErrorText, useAdminResource } from '@/hooks/useAdminResource';
import { useUrlPage } from '@/hooks/useUrlPage';
import { adminFetch } from '@/lib/adminApi';
import {
  dataDeletionsPath,
  EMPTY_DELETION_FILTERS,
  type DeletionFilters,
  type PendingDeletionItem,
  type Urgency,
  type UrgencyFilter,
} from '@/lib/data-deletion-format';

interface DeletionPage {
  items: PendingDeletionItem[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<UrgencyFilter, number>;
}

const EMPTY_COUNTS: Record<Urgency, number> = { overdue: 0, soon: 0, grace: 0 };

// Hàng đợi yêu cầu xoá dữ liệu đang chờ (tai-lieu-chuc-nang.md #104) — luồng tự động (cron hard-delete sau 30 ngày) đã
// có sẵn, đây là bổ sung cho admin chủ động xem/đẩy nhanh khi cần gấp. Mức gấp + ô tìm + phân trang số 30 dòng ở server
// (?page= trên URL), số đếm từng tab do server trả. Đổi lọc → trang 1.
export function useDataDeletions() {
  const errorText = useAdminErrorText();
  const [page, setPage] = useUrlPage();
  const [filters, setFiltersState] = React.useState<DeletionFilters>(EMPTY_DELETION_FILTERS);
  const { data, error, reload } = useAdminResource<DeletionPage>(dataDeletionsPath(filters, page));
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [pendingId, setPendingId] = React.useState<string | null>(null);

  const setFilters = (patch: Partial<DeletionFilters>) => {
    if (page !== 1) setPage(1);
    setFiltersState((current) => ({ ...current, ...patch }));
  };

  async function expedite(requestId: string): Promise<void> {
    setPendingId(requestId);
    setActionError(null);
    try {
      await adminFetch(`/api/admin/data-deletion-requests/${requestId}`, {
        method: 'PATCH',
        body: JSON.stringify({ expedited: true }),
      });
    } catch (err) {
      setActionError(errorText(err));
    } finally {
      // Lỗi 409 (người dùng vừa khôi phục) cũng cần tải lại để dòng đó biến mất.
      await reload();
      setPendingId(null);
    }
  }

  const counts = data?.counts;
  return {
    loaded: data !== null,
    rows: data?.items ?? [],
    total: data?.total ?? 0,
    pageSize: data?.pageSize ?? 30,
    all: counts?.all ?? 0,
    counts: counts
      ? { overdue: counts.overdue, soon: counts.soon, grace: counts.grace }
      : EMPTY_COUNTS,
    page,
    setPage,
    error: actionError ?? error,
    pendingId,
    expedite,
    filters,
    setFilters,
    filtering: Boolean(filters.search.trim()) || filters.urgency !== 'all',
    clearFilters: () => setFilters(EMPTY_DELETION_FILTERS),
  };
}

export type DataDeletionState = ReturnType<typeof useDataDeletions>;
