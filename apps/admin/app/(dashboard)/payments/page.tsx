'use client';

import { BankReview } from './bank-review';
import { PayoutsTable } from './payouts-table';
import { PayoutsToolbar } from './payouts-toolbar';
import { RefreshBar } from './refresh-bar';

import { AdminError } from '@/components/admin-error';
import { PaginationControls } from '@/components/pagination-controls';
import { useAdminBankAccounts } from '@/hooks/useAdminBankAccounts';
import { useAdminPayouts } from '@/hooks/useAdminPayouts';
import { useCachedQuery } from '@/hooks/useCachedQuery';
import { useClampPage } from '@/hooks/useUrlPage';

interface PayoutCapability {
  canProcess: boolean;
  mode: string;
  message: string;
}

/** Đang tải lần đầu: chưa có dữ liệu để hiện và chưa lỗi. */
const waiting = (data: unknown, error: string | null) => data === null && !error;

// I1 — Rút tiền & ngân hàng. Mọi danh sách lấy từ cache: quay lại trang hay đổi bộ lọc đã xem KHÔNG gọi lại API; chỉ tải
// khi chưa có hoặc bấm "Tải lại". Duyệt / từ chối / chi xong thì sửa đúng dòng đó tại chỗ. Bấm tên người để mở hồ sơ ở
// tab "Rút tiền" (lịch sử rút + hoạt động) trước khi duyệt.
export default function PaymentsPage() {
  const capability = useCachedQuery<PayoutCapability>('/api/admin/payout-capabilities');
  const bank = useAdminBankAccounts();
  const payouts = useAdminPayouts();
  const totalPages = Math.max(1, Math.ceil(payouts.total / payouts.pageSize));
  useClampPage(payouts.page, totalPages, payouts.payouts !== null, payouts.setPage);
  const payoutsLoading = waiting(payouts.payouts, payouts.error);
  const firstLoad = capability.loading || waiting(bank.accounts, bank.error) || payoutsLoading;
  const stamps = [capability.fetchedAt, bank.fetchedAt, payouts.fetchedAt].filter(
    (value): value is number => value !== null,
  );

  return (
    <div>
      <RefreshBar
        message={capability.data?.message ?? capability.error}
        // Mốc cũ nhất trong các phần đang hiện — "cập nhật lúc" không được trẻ hơn dữ liệu thật.
        fetchedAt={stamps.length ? Math.min(...stamps) : null}
        loading={firstLoad}
        refreshing={capability.refreshing || bank.refreshing || payouts.refreshing}
        onReload={() => void Promise.all([capability.reload(), bank.reload(), payouts.reload()])}
      />
      <BankReview bank={bank} />
      <h2 className="mb-3 text-base font-semibold text-stone-900">Yêu cầu rút tiền</h2>
      <PayoutsToolbar
        value={payouts.filters}
        total={payouts.payouts === null ? null : payouts.total}
        loading={payoutsLoading}
        onChange={payouts.setFilters}
      />
      <AdminError message={payouts.error} />
      {!payouts.error || payouts.payouts !== null ? (
        <PayoutsTable
          canProcess={capability.data?.canProcess === true}
          // Chờ biết quyền chi hộ rồi mới hiện bảng — không thì cột "Chi tiền" bật ra sau.
          payouts={capability.loading ? null : payouts.payouts}
          pendingId={payouts.pendingId}
          onProcess={(id) => void payouts.processPayout(id)}
        />
      ) : null}
      {payouts.total > payouts.pageSize ? (
        <PaginationControls
          page={payouts.page}
          totalPages={totalPages}
          total={payouts.total}
          unit="yêu cầu"
          loading={payouts.payouts === null}
          onChange={payouts.setPage}
        />
      ) : null}
    </div>
  );
}
