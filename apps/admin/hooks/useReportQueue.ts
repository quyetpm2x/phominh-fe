import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';
import { useLatestRequest } from './useLatestRequest';

import { adminFetch } from '@/lib/adminApi';
import type { PostType } from '@/lib/post-extras-format';
import {
  EMPTY_REPORT_FILTER,
  appendReportPage,
  applyReportUpdate,
  reportQueuePath,
  type ReportUpdateResult,
  type ReportFilter,
  type ReportPage,
} from '@/lib/report-queue';
import { cacheGet, cacheSet } from '@/lib/resource-cache';

export type ReportStatus = 'pending' | 'reviewed' | 'actioned' | 'dismissed';

export interface ReportPost {
  id: string;
  content: string;
  postType: PostType;
  topic: string;
  displayMode: string;
  gifId: string | null;
  isLibraryPhoto: boolean;
  status: string;
  createdAt: string;
  author: { id: string; realName: string | null; nickname: string | null };
  images: {
    kind: 'image' | 'video';
    url: string;
    thumbUrl: string | null;
    exifCapturedAt: string | null;
  }[];
}

export interface ReportComment {
  id: string;
  content: string;
  postId: string;
  displayMode: string;
  mediaKind: string | null;
  mediaUrl: string | null;
  mediaThumbUrl: string | null;
  sticker: string | null;
  isHidden: boolean;
  createdAt: string;
  author: { id: string; realName: string | null; nickname: string | null };
}

export interface ReportMessage {
  id: string;
  deletedAt: string | null;
  createdAt: string;
  sender: { id: string; realName: string | null; nickname: string | null };
}

export interface ReportItem {
  id: string;
  reason: string;
  description: string | null;
  status: ReportStatus;
  createdAt: string;
  postId: string | null;
  commentId: string | null;
  messageId: string | null;
  /** Số report KHÁC đang chờ xử lý về cùng nội dung (mỗi report vẫn xử lý riêng). */
  otherPendingCount: number;
  post?: ReportPost;
  comment?: ReportComment;
  message?: ReportMessage;
}

export interface UpdateStatusInput {
  status: ReportStatus;
  removePost?: boolean;
  hideComment?: boolean;
  removeMessage?: boolean;
  /** "Xử lý cả nhóm": áp cùng quyết định cho mọi report khác đang chờ về cùng nội dung. */
  applyToGroup?: boolean;
}

// Trang đầu của 1 bộ lọc: đổi tab / bộ lọc / quay lại trang thì hiện ngay bản đã có trong cache rồi tải lại ngầm, không
// skeleton. patchPage sửa trang đang xem + cache của đúng bộ lọc đó (không tải lại cả hàng đợi).
function useReportPage(path: string, morePath: (cursor: string) => string) {
  const errorText = useAdminErrorText();
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [page, setPage] = React.useState<ReportPage | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const begin = useLatestRequest();
  const load = React.useCallback(async () => {
    const current = begin();
    setError(null);
    try {
      const data = await adminFetch<ReportPage>(path);
      cacheSet(path, data);
      if (current()) setPage(data);
    } catch (err) {
      if (current()) setError(errorText(err));
    }
  }, [begin, path, errorText]);

  React.useEffect(() => {
    setPage(cacheGet<ReportPage>(path) ?? null);
    void load();
  }, [load, path]);

  const patchPage = React.useCallback(
    (update: (current: ReportPage) => ReportPage) =>
      setPage((current) => {
        if (!current) return current;
        const next = update(current);
        cacheSet(path, next);
        return next;
      }),
    [path],
  );
  const more = React.useRef(morePath);
  more.current = morePath;
  // "Xem thêm": nối 30 report kế; đổi bộ lọc giữa chừng (begin mới) thì bỏ kết quả cũ.
  const loadMore = React.useCallback(async () => {
    if (!page?.nextCursor) return;
    const current = begin();
    setLoadingMore(true);
    setError(null);
    try {
      const next = await adminFetch<ReportPage>(more.current(page.nextCursor));
      if (current()) patchPage((data) => appendReportPage(data, next));
    } catch (err) {
      if (current()) setError(errorText(err));
    } finally {
      setLoadingMore(false);
    }
  }, [page?.nextCursor, begin, patchPage, errorText]);

  return { page, error, setError, patchPage, loadMore, loadingMore };
}

// Dùng chung cho các hàng đợi report (B1/B2/B6) — chỉ khác endpoint nguồn, cùng 1 endpoint cập nhật trạng thái
// (PATCH admin/reports/:id/status). Server lọc + phân trang (30 report/trang, "Xem thêm" nối trang kế). Bộ lọc giữ nguyên
// khi đổi tab trạng thái: admin hay tìm 1 người rồi xem lần lượt các tab.
export function useReportQueue(endpoint: string) {
  const errorText = useAdminErrorText();
  const [statusFilter, setStatusFilter] = React.useState<ReportStatus | undefined>('pending');
  const [filter, setFilter] = React.useState<ReportFilter>(EMPTY_REPORT_FILTER);
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const { page, error, setError, patchPage, loadMore, loadingMore } = useReportPage(
    reportQueuePath(endpoint, statusFilter, filter),
    (cursor) => reportQueuePath(endpoint, statusFilter, filter, cursor),
  );

  const updateStatus = React.useCallback(
    async (reportId: string, input: UpdateStatusInput): Promise<boolean> => {
      setPendingId(reportId);
      setError(null);
      try {
        const updated = await adminFetch<ReportUpdateResult>(
          `/api/admin/reports/${reportId}/status`,
          { method: 'PATCH', body: JSON.stringify(input) },
        );
        patchPage((data) => applyReportUpdate(data, updated, statusFilter));
        return true;
      } catch (err) {
        setError(errorText(err));
        return false;
      } finally {
        setPendingId(null);
      }
    },
    [patchPage, statusFilter, setError, errorText],
  );

  const patchFilter = React.useCallback(
    (patch: Partial<ReportFilter>) => setFilter((current) => ({ ...current, ...patch })),
    [],
  );

  return {
    page,
    error,
    statusFilter,
    setStatusFilter,
    filter,
    patchFilter,
    pendingId,
    updateStatus,
    loadMore,
    loadingMore,
  };
}
