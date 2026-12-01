import * as React from 'react';

import type { AdminComment, AdminCommentRoot, AdminPostDetail } from './useAdminPosts';
import { useAdminErrorText } from './useAdminResource';

import { adminFetch } from '@/lib/adminApi';
import {
  appendReplies,
  appendRoots,
  hasComment,
  replaceThread,
  type CommentList,
} from '@/lib/post-comments';

type Page<T> = { items: T[]; nextCursor: string | null };

const threadPath = (commentId: string) => `/api/admin/comments/${commentId}/thread`;

/** Chạy 1 lần tải (theo khoá để nút đúng chỗ hiện vòng xoay), gom lỗi thành câu báo. */
function useTask() {
  const errorText = useAdminErrorText();
  const [loadingKey, setLoadingKey] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const run = React.useCallback(
    async (key: string, task: () => Promise<void>) => {
      setLoadingKey(key);
      setError(null);
      try {
        await task();
      } catch (err) {
        setError(errorText(err));
      } finally {
        setLoadingKey(null);
      }
    },
    [errorText],
  );
  return { run, loadingKey, error };
}

// Bình luận trong modal chi tiết bài: trang đầu đi kèm chi tiết bài, "Xem thêm" tải tiếp 20 bình luận gốc / 20 trả lời của
// 1 luồng. Danh sách chỉ lấy từ chi tiết ở LẦN ĐẦU mở bài (chi tiết tải lại sau thao tác thì giữ phần đã tải); ẩn / bỏ ẩn 1
// bình luận thì làm mới đúng luồng đó. Bình luận cần chú ý (B2) chưa có trong trang đầu → tải luồng của nó chèn lên đầu.
export function usePostComments(detail: AdminPostDetail | null, highlightCommentId?: string) {
  const [list, setList] = React.useState<CommentList | null>(null);
  const { run, loadingKey, error } = useTask();
  const postId = detail?.id ?? null;
  const initialized = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!detail || initialized.current === detail.id) return;
    initialized.current = detail.id;
    const first = { roots: detail.comments, nextCursor: detail.commentsNextCursor };
    setList(first);
    if (highlightCommentId && !hasComment(first, highlightCommentId)) {
      void run('thread', async () => {
        const thread = await adminFetch<AdminCommentRoot>(threadPath(highlightCommentId));
        setList((current) => current && replaceThread(current, thread));
      });
    }
  }, [detail, highlightCommentId, run]);

  const loadMoreRoots = React.useCallback(() => {
    if (!postId || !list?.nextCursor) return;
    const cursor = encodeURIComponent(list.nextCursor);
    void run('roots', async () => {
      const page = await adminFetch<Page<AdminCommentRoot>>(
        `/api/admin/posts/${postId}/comments?cursor=${cursor}`,
      );
      setList((current) => current && appendRoots(current, page));
    });
  }, [postId, list?.nextCursor, run]);

  const loadMoreReplies = React.useCallback(
    (root: AdminCommentRoot) => {
      if (!root.repliesNextCursor) return;
      const cursor = encodeURIComponent(root.repliesNextCursor);
      void run(root.id, async () => {
        const page = await adminFetch<Page<AdminComment>>(
          `/api/admin/comments/${root.id}/replies?cursor=${cursor}`,
        );
        setList((current) => current && appendReplies(current, root.id, page));
      });
    },
    [run],
  );

  /** Sau khi ẩn / bỏ ẩn 1 bình luận: tải lại luồng chứa nó (backend ẩn cả nhánh). */
  const refreshThread = React.useCallback(
    (commentId: string) =>
      run('thread', async () => {
        const thread = await adminFetch<AdminCommentRoot>(threadPath(commentId));
        setList((current) => current && replaceThread(current, thread));
      }),
    [run],
  );

  return { list, loadingKey, error, loadMoreRoots, loadMoreReplies, refreshThread };
}
