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

/** Chạy theo khoá để nút đúng chỗ hiện vòng xoay. */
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

// Danh sách chỉ lấy từ chi tiết ở lần đầu mở bài; chi tiết tải lại sau thao tác thì giữ phần đã tải.
// Bình luận cần chú ý chưa có trong trang đầu thì tải luồng của nó chèn lên đầu.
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

  /** Backend ẩn cả nhánh nên tải lại cả luồng chứa bình luận. */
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
