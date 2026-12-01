'use client';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, SkeletonBlock } from '@/components/admin-loading';
import { DeletionTable } from '@/components/data-deletion/deletion-table';
import { DeletionToolbar } from '@/components/data-deletion/deletion-toolbar';
import { PaginationControls } from '@/components/pagination-controls';
import { useDataDeletions, type DataDeletionState } from '@/hooks/useDataDeletions';
import { useClampPage } from '@/hooks/useUrlPage';
import { GRACE_DAYS } from '@/lib/data-deletion-format';
import { SEARCH_TOO_SHORT_TEXT, searchTooShort } from '@/lib/search-hint';

// Xử lý yêu cầu xóa dữ liệu (tai-lieu-chuc-nang.md #104, NĐ 13/2023) — luồng tự động (cron hard-delete sau 30 ngày)
// đã có sẵn; trang này để admin chủ động xem hàng đợi (gần hạn nhất trước) và đẩy nhanh khi có yêu cầu chính thức.
// Lọc + phân trang 30 dòng ở server.
export default function LegalF2Page() {
  const state = useDataDeletions();
  const totalPages = Math.max(1, Math.ceil(state.total / state.pageSize));
  useClampPage(state.page, totalPages, state.loaded, state.setPage);
  return (
    <div className="flex flex-col gap-4">
      <AdminError message={state.error} />
      <div className="overflow-clip rounded-xl border border-stone-200 bg-white shadow-sm">
        <DeletionToolbar state={state} />
        <Body state={state} />
        <p className="border-t border-stone-100 px-5 py-3 text-xs text-stone-600">
          Hệ thống tự xoá vĩnh viễn lúc 03:00 sáng, ở lượt chạy đầu tiên sau khi đủ {GRACE_DAYS}{' '}
          ngày kể từ lúc yêu cầu. Người dùng đăng nhập lại trước đó thì yêu cầu tự huỷ.
        </p>
      </div>
      {state.total > state.pageSize ? (
        <PaginationControls
          page={state.page}
          totalPages={totalPages}
          total={state.total}
          unit="yêu cầu"
          loading={!state.loaded}
          onChange={state.setPage}
        />
      ) : !state.loaded && !state.error && state.page > 1 ? (
        // Đang sang trang khác (chưa có tổng): giữ chỗ thanh phân trang — đang ở trang > 1 thì chắc chắn có nó.
        <SkeletonBlock label="" className="mt-3.5 block h-8 w-full" />
      ) : null}
    </div>
  );
}

function emptyText(state: DataDeletionState): string {
  if (searchTooShort(state.filters.search)) return SEARCH_TOO_SHORT_TEXT;
  return state.filtering
    ? 'Không có yêu cầu nào khớp bộ lọc.'
    : 'Không có yêu cầu xoá dữ liệu nào đang chờ.';
}

function Body({ state }: { state: DataDeletionState }) {
  if (!state.loaded) return state.error ? null : <AdminSkeleton />;
  if (state.rows.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-5 py-12 text-center text-sm text-stone-600">
        <p>{emptyText(state)}</p>
        {state.filtering ? (
          <button
            type="button"
            onClick={state.clearFilters}
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            Xoá bộ lọc
          </button>
        ) : null}
      </div>
    );
  }
  return (
    <DeletionTable
      rows={state.rows}
      pendingId={state.pendingId}
      onExpedite={(requestId) => void state.expedite(requestId)}
    />
  );
}
