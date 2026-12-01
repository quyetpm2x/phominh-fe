'use client';

import { AccessLogRow } from '@/components/access-log/access-log-row';
import { AccessLogToolbar } from '@/components/access-log/access-log-toolbar';
import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, SkeletonBlock } from '@/components/admin-loading';
import { PaginationControls } from '@/components/pagination-controls';
import { useAuditLog, type AuditLogState } from '@/hooks/useAuditLog';
import { useClampPage } from '@/hooks/useUrlPage';
import { groupByDay } from '@/lib/action-log-format';
import { countLabel } from '@/lib/total-count';

// Log truy cập dữ liệu nhạy cảm (tai-lieu-chuc-nang.md #105) — audit trail chỉ đọc, không sửa/xoá được. Khác A4: đây là
// việc XEM dữ liệu nhạy cảm, A4 là việc THAY ĐỔI dữ liệu — nên dùng chung khuôn dòng thời gian gom theo ngày.
export default function LegalF3Page() {
  const log = useAuditLog();
  return (
    <div className="flex flex-col gap-4">
      <AccessLogToolbar log={log} />
      {log.error ? (
        <AdminError message={log.error} />
      ) : log.loading ? (
        <>
          <SkeletonBlock label="" className="h-5 w-44" />
          <AdminSkeleton />
          {/* Đang ở trang > 1 thì chắc chắn có thanh phân trang — giữ chỗ cho nó. */}
          {log.page > 1 ? <SkeletonBlock label="" className="mt-3.5 block h-8 w-full" /> : null}
        </>
      ) : (
        <Results log={log} />
      )}
    </div>
  );
}

function Summary({ log }: { log: AuditLogState }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-stone-600">
      <p aria-live="polite">
        <span className="font-semibold tabular-nums text-stone-900">
          {countLabel(log.total, log.totalKind)}
        </span>{' '}
        {log.filtering ? 'lần truy cập khớp bộ lọc' : 'lần truy cập'}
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

function Results({ log }: { log: AuditLogState }) {
  const groups = groupByDay(log.entries, new Date());
  const totalPages = Math.max(1, Math.ceil(log.total / log.pageSize));
  useClampPage(log.page, totalPages, !log.loading && !log.error, log.setPage);
  if (groups.length === 0) {
    return (
      <>
        <Summary log={log} />
        <p className="rounded-xl border border-dashed border-stone-300 bg-white/60 p-8 text-center text-sm text-stone-600">
          {log.filtering
            ? 'Không có lần truy cập nào khớp bộ lọc.'
            : 'Chưa có ai xem dữ liệu nhạy cảm.'}
        </p>
      </>
    );
  }
  return (
    <>
      <Summary log={log} />
      <div className="overflow-clip rounded-xl border border-stone-200 bg-white shadow-sm">
        {groups.map((group) => {
          const count = group.items.reduce((sum, entry) => sum + entry.times.length, 0);
          return (
            <section
              key={group.key}
              aria-label={group.label}
              className="border-t border-stone-200 first:border-t-0"
            >
              <h2 className="bg-stone-25/95 sticky top-0 z-10 flex items-baseline gap-2 border-b border-stone-200 px-5 py-2 backdrop-blur">
                <span className="text-sm font-semibold text-stone-900">{group.label}</span>
                {group.detail ? (
                  <span className="text-sm text-stone-600">{group.detail}</span>
                ) : null}
                <span className="ml-auto text-xs tabular-nums text-stone-600">
                  {count} lần truy cập
                </span>
              </h2>
              <ul>
                {group.items.map((entry) => (
                  <AccessLogRow key={entry.id} entry={entry} />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {log.total > log.pageSize ? (
        <PaginationControls
          page={log.page}
          totalPages={totalPages}
          total={log.total}
          totalText={countLabel(log.total, log.totalKind)}
          unit="lần truy cập"
          loading={log.loading}
          onChange={log.setPage}
        />
      ) : null}
    </>
  );
}
