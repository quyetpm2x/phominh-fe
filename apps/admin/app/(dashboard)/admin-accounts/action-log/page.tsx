'use client';

import { ActionLogRow } from '@/components/action-log/action-log-row';
import { ActionLogToolbar } from '@/components/action-log/action-log-toolbar';
import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { PaginationControls } from '@/components/pagination-controls';
import { useActionLog, type ActionLogState } from '@/hooks/useActionLog';
import { useClampPage } from '@/hooks/useUrlPage';
import { groupByDay } from '@/lib/action-log-format';

// Nhật ký thao tác của admin, chỉ đọc. Khác F3: F3 là việc XEM dữ liệu nhạy cảm, đây là việc THAY ĐỔI dữ liệu. Mỗi dòng
// đọc như 1 câu tiếng Việt, gom theo ngày; lọc và phân trang số ở server (?page= trên URL). Thanh lọc luôn giữ nguyên khi tải lại để ô tìm
// kiếm không mất con trỏ.
export default function ActionLogPage() {
  const log = useActionLog();
  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <ActionLogToolbar log={log} />
      {log.error ? (
        <AdminError message={log.error} />
      ) : log.loading ? (
        <AdminSkeleton />
      ) : (
        <Results log={log} />
      )}
    </div>
  );
}

function Summary({ log }: { log: ActionLogState }) {
  const total = `${log.totalCapped ? 'hơn ' : ''}${log.total.toLocaleString('vi-VN')}`;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-stone-600">
      <p aria-live="polite">
        <span className="font-semibold tabular-nums text-stone-900">{total}</span>{' '}
        {log.filtering ? 'thao tác khớp bộ lọc' : 'thao tác'}
      </p>
      {log.filtering ? (
        <button
          type="button"
          onClick={log.clearFilters}
          className="text-primary font-medium underline-offset-4 hover:underline"
        >
          Xoá bộ lọc
        </button>
      ) : null}
    </div>
  );
}

function Results({ log }: { log: ActionLogState }) {
  const groups = groupByDay(log.logs, new Date());
  const totalPages = Math.max(1, Math.ceil(log.total / log.pageSize));
  useClampPage(log.page, totalPages, !log.loading && !log.error, log.setPage);
  return (
    <>
      <Summary log={log} />
      {groups.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 bg-white/60 p-8 text-center text-sm text-stone-600">
          {log.filtering ? 'Không có thao tác nào khớp bộ lọc.' : 'Chưa có thao tác nào.'}
        </p>
      ) : (
        <div className="overflow-clip rounded-xl border border-stone-200 bg-white shadow-sm">
          {groups.map((group) => (
            <section key={group.key} aria-label={group.label}>
              <h2 className="bg-stone-25/95 sticky top-0 z-10 flex items-baseline gap-2 border-y border-stone-200 px-5 py-2 backdrop-blur first:border-t-0">
                <span className="text-sm font-semibold text-stone-900">{group.label}</span>
                {group.detail ? (
                  <span className="text-sm text-stone-600">{group.detail}</span>
                ) : null}
                <span className="ml-auto text-xs tabular-nums text-stone-600">
                  {group.items.length} thao tác
                </span>
              </h2>
              <ul>
                {group.items.map((item) => (
                  <ActionLogRow key={item.id} log={item} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      {log.total > log.pageSize ? (
        <PaginationControls
          page={log.page}
          totalPages={totalPages}
          total={log.total}
          unit="thao tác"
          loading={log.loading}
          onChange={log.setPage}
        />
      ) : null}
    </>
  );
}
