import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';
import { invalidateQueries, useCachedQuery } from './useCachedQuery';
import { useUrlPage } from './useUrlPage';
import { notifyWorkQueuesChanged } from './useWorkQueues';

import { adminFetch } from '@/lib/adminApi';
import {
  applyProcessedPayout,
  isStalePayoutList,
  payoutsPath,
  type PayoutFilters,
  type PayoutStatus,
} from '@/lib/payout-list';

export type { PayoutFilters, PayoutStatus };

// Lệnh rút của tài khoản đã xoá hẳn vẫn giữ (chứng từ tiền) nhưng ẩn danh: userId / SĐT / ngân hàng = null,
// userName = "Tài khoản đã xoá".
export interface AdminPayoutItem {
  id: string;
  userId: string | null;
  userName: string;
  userPhoneNumber: string | null;
  amount: number;
  source: 'leaderboard' | 'referral';
  status: PayoutStatus;
  bankCode: string | null;
  /** "•••• 6789" — số đầy đủ phải bấm xem (usePayoutAccountReveal, có ghi nhật ký). */
  accountNumberMasked: string | null;
  accountHolderName: string | null;
  providerTransactionId: string | null;
  createdAt: string;
  requiresManualApproval: boolean;
  isFirstPayout: boolean;
}

interface PayoutPage {
  items: AdminPayoutItem[];
  total: number;
  page: number;
  pageSize: number;
}

// Hàng đợi duyệt chi hộ (tai-lieu-chuc-nang.md #115), phân trang số 30 dòng (?page= trên URL); lọc theo trạng thái,
// nguồn tiền, ô tìm — đổi bộ lọc → trang 1. Mỗi
// bộ lọc + trang cache riêng: chuyển qua lại giữa các trang đã xem không gọi lại API. Duyệt & chi xong thì sửa dòng đó tại
// chỗ bằng kết quả server và đánh dấu mọi danh sách rút tiền khác (bộ lọc / trang / lịch sử từng người) đã cũ.
export function useAdminPayouts() {
  const errorText = useAdminErrorText();
  const [page, setPage] = useUrlPage();
  const [filters, setFilterState] = React.useState<PayoutFilters>({ status: 'pending' });
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const statusFilter = filters.status;
  const path = payoutsPath(filters, page);
  const query = useCachedQuery<PayoutPage>(path);
  const { mutate, reload } = query;
  const setFilters = (patch: PayoutFilters) => {
    if (page !== 1) setPage(1);
    setFilterState((current) => ({ ...current, ...patch }));
  };

  const processPayout = React.useCallback(
    async (payoutId: string) => {
      setPendingId(payoutId);
      setActionError(null);
      try {
        const updated = await adminFetch<{
          id: string;
          status: PayoutStatus;
          providerTransactionId: string | null;
        }>(`/api/admin/payouts/${payoutId}`, { method: 'PATCH' });
        mutate((data) => ({
          ...data,
          items: applyProcessedPayout(data.items, statusFilter, updated),
        }));
      } catch (err) {
        setActionError(errorText(err));
        // Lỗi có thể đến SAU khi server đã đổi trạng thái (cổng chi hộ báo lỗi) — tải lại cho chắc.
        void reload();
      } finally {
        invalidateQueries((other) => isStalePayoutList(other, path));
        notifyWorkQueuesChanged();
        setPendingId(null);
      }
    },
    [errorText, mutate, reload, statusFilter, path],
  );

  const reloadAll = React.useCallback(() => {
    invalidateQueries((other) => isStalePayoutList(other, path));
    setActionError(null);
    return reload();
  }, [reload, path]);

  return {
    payouts: query.data?.items ?? null,
    total: query.data?.total ?? 0,
    pageSize: query.data?.pageSize ?? 30,
    page,
    setPage,
    error: actionError ?? query.error,
    fetchedAt: query.fetchedAt,
    refreshing: query.refreshing,
    filters,
    setFilters,
    pendingId,
    processPayout,
    reload: reloadAll,
  };
}
