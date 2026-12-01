'use client';

import type { ReactNode } from 'react';

import { Pill } from './pill';
import { ReportActionBar } from './report-action-bar';
import { ReportQueueToolbar } from './report-queue-toolbar';
import { ReportUndoBar } from './report-undo-bar';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { useReportDecisions, type ReportDecision } from '@/hooks/useReportDecisions';
import { useReportQueue, type ReportItem } from '@/hooks/useReportQueue';
import { formatDateTime } from '@/lib/format-time';
import { EMPTY_REPORT_FILTER, isReportFilterActive, type ReportPage } from '@/lib/report-queue';
import { STATUS_LABEL, STATUS_TONE } from '@/lib/reportLabels';

type RenderContent = (report: ReportItem) => { node: ReactNode; canAct: boolean };

// Khung dùng chung cho các hàng đợi report (B1/B2/B6) — phần nội dung
// (ảnh bài đăng vs nội dung bình luận) do renderContent quyết định, phần hành động (duyệt/cảnh
// cáo/gỡ-ẩn) giống hệt nhau. Lọc, tìm và phân trang chạy ở server (useReportQueue).
export function ReportQueueView({
  endpoint,
  severeActionLabel,
  extraField,
  renderContent,
}: {
  endpoint: string;
  severeActionLabel?: string;
  extraField?: 'removePost' | 'hideComment' | 'removeMessage';
  renderContent: RenderContent;
}) {
  const queue = useReportQueue(endpoint);
  const { page, error, pendingId, patchFilter } = queue;
  const decisions = useReportDecisions({
    updateStatus: queue.updateStatus,
    severeLabel: severeActionLabel,
    extraField,
  });

  return (
    <div>
      <ReportQueueToolbar
        status={queue.statusFilter}
        onStatus={queue.setStatusFilter}
        page={page}
        loading={page === null && !error}
        filter={queue.filter}
        onFilter={patchFilter}
      />
      <AdminError message={error} />
      {error && page === null ? null : (
        <QueueList
          page={page}
          filtered={isReportFilterActive(queue.filter)}
          onClearFilter={() => patchFilter(EMPTY_REPORT_FILTER)}
          renderRow={(report) => (
            <ReportRow
              key={report.id}
              report={report}
              renderContent={renderContent}
              severeActionLabel={extraField ? severeActionLabel : undefined}
              pending={pendingId === report.id}
              onDecide={(decision, groupCount) =>
                void decisions.decide(report.id, decision, groupCount)
              }
            />
          )}
        />
      )}
      {page?.nextCursor ? (
        <LoadMore loading={queue.loadingMore} onMore={() => void queue.loadMore()} />
      ) : null}
      {decisions.confirmDialog}
      <QueueUndoBar decisions={decisions} />
    </div>
  );
}

function LoadMore({ loading, onMore }: { loading: boolean; onMore: () => void }) {
  return (
    <div className="mt-4 flex justify-center">
      <LoadingButton
        type="button"
        loading={loading}
        onClick={onMore}
        className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
      >
        Xem thêm báo cáo
      </LoadingButton>
    </div>
  );
}

function QueueUndoBar({ decisions }: { decisions: ReturnType<typeof useReportDecisions> }) {
  if (!decisions.undo) return null;
  return (
    <ReportUndoBar
      text={decisions.undo.text}
      onUndo={() => void decisions.runUndo()}
      onClose={decisions.closeUndo}
    />
  );
}

const EMPTY_BOX =
  'border-border rounded-2xl border bg-white p-10 text-center text-sm text-stone-600';

// Phân biệt "hàng đợi trống" với "có report nhưng không cái nào khớp bộ lọc" (kèm nút xoá lọc ngay tại chỗ).
function QueueList({
  page,
  filtered,
  onClearFilter,
  renderRow,
}: {
  page: ReportPage | null;
  filtered: boolean;
  onClearFilter: () => void;
  renderRow: (report: ReportItem) => ReactNode;
}) {
  if (page === null) return <AdminSkeleton />;
  if (page.items.length > 0)
    return <div className="flex flex-col gap-4">{page.items.map(renderRow)}</div>;
  if (!filtered) return <div className={EMPTY_BOX}>Không có báo cáo nào ở mục này.</div>;
  return (
    <div className={EMPTY_BOX}>
      Không có báo cáo nào khớp bộ lọc.{' '}
      <button
        type="button"
        onClick={onClearFilter}
        className="text-primary font-semibold hover:underline"
      >
        Xoá bộ lọc
      </button>
    </div>
  );
}

function ReportRow({
  report,
  renderContent,
  severeActionLabel,
  pending,
  onDecide,
}: {
  report: ReportItem;
  renderContent: RenderContent;
  severeActionLabel?: string;
  pending: boolean;
  onDecide: (decision: ReportDecision, groupCount: number) => void;
}) {
  const { node, canAct } = renderContent(report);

  // Đầu thẻ: trạng thái · lý do · lúc báo cáo, nút xử lý ngay bên phải (không phải nhìn qua cột khác). Dưới: lời người
  // báo cáo (nếu có) và nội dung bị báo cáo dạng gọn.
  return (
    <article className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <header className="bg-stone-25 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-stone-200 px-4 py-2.5">
        <Pill tone={STATUS_TONE[report.status]}>{STATUS_LABEL[report.status]}</Pill>
        <span className="text-sm font-semibold text-stone-900">{report.reason}</span>
        <span className="text-xs text-stone-600">
          Báo cáo lúc {formatDateTime(report.createdAt)}
        </span>
        {report.otherPendingCount > 0 ? (
          <Pill tone="warn">
            +{report.otherPendingCount.toLocaleString('vi-VN')} báo cáo khác đang chờ về nội dung
            này
          </Pill>
        ) : null}
        {canAct ? (
          <div className="ml-auto">
            <ReportActionBar
              severeLabel={severeActionLabel}
              actioned={report.status === 'actioned'}
              pending={pending}
              otherPending={report.otherPendingCount}
              onDecide={onDecide}
            />
          </div>
        ) : null}
      </header>
      <div className="flex flex-col gap-3 p-4">
        {report.description ? (
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-stone-700">
            <span className="text-stone-600">Người báo cáo viết: </span>“{report.description}”
          </p>
        ) : null}
        <div className="min-w-0">{node}</div>
      </div>
    </article>
  );
}
