// Hàm thuần cho hàng đợi report B1/B2/B6 (server lọc + phân trang con trỏ, 30 report/trang): đường dẫn theo bộ lọc, nối
// trang, áp quyết định của admin tại chỗ (không tải lại cả hàng đợi), lựa chọn "Lý do". Test chạy thẳng bằng node --test.

import type { ReportItem, ReportStatus } from '../hooks/useReportQueue';

export interface ReportFilter {
  /** Tìm không dấu trong lời người báo cáo; dán UUID = đúng mã report / nội dung / người bị báo cáo. */
  search: string;
  /** Lý do report chính xác; '' = mọi lý do. */
  reason: string;
}

export const EMPTY_REPORT_FILTER: ReportFilter = { search: '', reason: '' };

export const isReportFilterActive = (filter: ReportFilter) =>
  filter.search.trim() !== '' || filter.reason !== '';

export interface ReportPage {
  items: ReportItem[];
  nextCursor: string | null;
  total: number | null;
  totalKind: 'exact' | 'atLeast' | null;
  reasons: { reason: string; count: number | null }[] | null;
}

/** Bộ lọc → đường dẫn API (khoá cache). Tab "Tất cả" gửi status=all; server mặc định "Chờ xử lý". */
export function reportQueuePath(
  endpoint: string,
  status: ReportStatus | undefined,
  filter: ReportFilter,
  cursor?: string,
): string {
  const params = new URLSearchParams({ status: status ?? 'all' });
  if (filter.reason) params.set('reason', filter.reason);
  const q = filter.search.trim();
  if (q) params.set('q', q);
  if (cursor) params.set('cursor', cursor);
  return `${endpoint}?${params.toString()}`;
}

/** Nối trang kế: giữ tổng + lý do của trang đầu (trang sau không tính lại), bỏ dòng trùng. */
export function appendReportPage(current: ReportPage, next: ReportPage): ReportPage {
  const seen = new Set(current.items.map((item) => item.id));
  return {
    ...current,
    items: [...current.items, ...next.items.filter((item) => !seen.has(item.id))],
    nextCursor: next.nextCursor,
  };
}

const targetOf = (report: ReportItem) => report.postId ?? report.commentId ?? report.messageId;

/** Kết quả PATCH trạng thái; groupedCount = số report khác được áp cùng quyết định ("Xử lý cả nhóm"). */
export interface ReportUpdateResult {
  id: string;
  status: ReportStatus;
  groupedCount?: number;
}

// Thẻ nào trong trang cũng bị "Xử lý cả nhóm" đổi theo: cùng nội dung, đang chờ — hoặc cả "Đã xử lý" khi hoàn tác gỡ
// (khớp groupStatuses ở backend).
function inGroup(item: ReportItem, before: ReportItem, updated: ReportUpdateResult): boolean {
  if (!updated.groupedCount || item.id === before.id) return false;
  const target = targetOf(before);
  if (!target || targetOf(item) !== target) return false;
  const undoing = before.status === 'actioned' && updated.status === 'dismissed';
  return item.status === 'pending' || (undoing && item.status === 'actioned');
}

/**
 * Áp kết quả 1 quyết định vào trang đang xem: report không còn khớp tab trạng thái thì rời danh sách (tổng chính xác trừ
 * theo), còn khớp thì đổi trạng thái tại chỗ. Report vừa rời "Chờ xử lý" → các thẻ cùng nội dung bớt 1 report đang chờ.
 * "Xử lý cả nhóm": các thẻ trong nhóm đổi theo (rời tab như report chính), các thẻ cùng nội dung còn lại hết số đang chờ.
 */
export function applyReportUpdate(
  page: ReportPage,
  updated: ReportUpdateResult,
  statusFilter: ReportStatus | undefined,
): ReportPage {
  const before = page.items.find((item) => item.id === updated.id);
  if (!before) return page;
  const leaves = statusFilter !== undefined && updated.status !== statusFilter;
  const leftPending = before.status === 'pending' && updated.status !== 'pending';
  const target = targetOf(before);
  let removed = 0;
  const items = page.items.flatMap((item) => {
    if (item.id === updated.id || inGroup(item, before, updated)) {
      if (leaves) removed += 1;
      const otherPendingCount = updated.groupedCount ? 0 : item.otherPendingCount;
      return leaves ? [] : [{ ...item, status: updated.status, otherPendingCount }];
    }
    if (leftPending && target && targetOf(item) === target) {
      const otherPendingCount = updated.groupedCount ? 0 : Math.max(0, item.otherPendingCount - 1);
      return [{ ...item, otherPendingCount }];
    }
    return [item];
  });
  // Tab "Chờ xử lý": cả nhóm (kể cả phần chưa tải) đều nằm trong tổng của tab nên trừ đủ.
  const dropped = leaves && statusFilter === 'pending' ? 1 + (updated.groupedCount ?? 0) : removed;
  const total =
    page.total !== null && page.totalKind === 'exact'
      ? Math.max(0, page.total - dropped)
      : page.total;
  return { ...page, items, total };
}

/** "12 báo cáo" · "hơn 10.000 báo cáo"; '' khi chưa có tổng. */
export function reportTotalLabel(page: ReportPage | null): string {
  if (!page || page.total === null) return '';
  const count = page.total.toLocaleString('vi-VN');
  return page.totalKind === 'atLeast' ? `hơn ${count} báo cáo` : `${count} báo cáo`;
}

/** Lựa chọn "Lý do" do server đếm cho tab đang xem (nhiều nhất trước). Lý do đang chọn mà không còn trong danh sách (vd
 * vừa đổi tab) vẫn được giữ để ô chọn không bị trống. */
export function reportReasonOptions(
  reasons: ReportPage['reasons'],
  selected: string,
): { value: string; label: string }[] {
  const list = reasons ?? [];
  const options = list.map(({ reason, count }) => ({
    value: reason,
    label: count === null ? reason : `${reason} (${count.toLocaleString('vi-VN')})`,
  }));
  if (selected && !list.some((item) => item.reason === selected)) {
    options.push({ value: selected, label: selected });
  }
  return [{ value: '', label: 'Mọi lý do' }, ...options];
}
