import * as React from 'react';

import { AdminApiError, adminFetch } from '@/lib/adminApi';

export type ModerationTarget = { kind: 'post' } | { kind: 'comment'; commentId: string };
export type ModerationOp = 'hide' | 'unhide';
/** Thao tác riêng của bài khảo sát / sự kiện — chỉ áp dụng cho bài, không cho bình luận, không hoàn tác được. */
export type PostExtraOp = 'close_poll' | 'cancel_event';
export type ModerationRequest =
  { target: ModerationTarget; op: ModerationOp } | { target: { kind: 'post' }; op: PostExtraOp };

/** Khoá "đang chạy" của 1 đích: 'post' hoặc id bình luận. */
export const moderationKey = (target: ModerationTarget) =>
  target.kind === 'post' ? 'post' : target.commentId;

const FAILED: Record<ModerationOp, Record<ModerationTarget['kind'], string>> = {
  hide: { post: 'Không ẩn được bài đăng', comment: 'Không ẩn được bình luận' },
  unhide: { post: 'Không bỏ ẩn được bài đăng', comment: 'Không bỏ ẩn được bình luận' },
};

const EXTRA: Record<PostExtraOp, { path: string; body: object; failed: string }> = {
  close_poll: { path: 'poll', body: { closed: true }, failed: 'Không đóng được khảo sát' },
  cancel_event: { path: 'event', body: { status: 'cancelled' }, failed: 'Không huỷ được sự kiện' },
};

export const isPostExtraOp = (op: ModerationRequest['op']): op is PostExtraOp => op in EXTRA;

/** Lời gọi API (đều PATCH) + câu báo lỗi dự phòng của 1 yêu cầu: ẩn / bỏ ẩn gửi `hidden` lên chính bài / bình luận,
 *  đóng khảo sát / huỷ sự kiện gửi trạng thái mới lên khối `poll` / `event` của bài. */
function requestCall(postId: string, { target, op }: ModerationRequest) {
  if (isPostExtraOp(op)) {
    const { path, body, failed } = EXTRA[op];
    return { path: `/api/admin/posts/${postId}/${path}`, body, failed };
  }
  const path =
    target.kind === 'post'
      ? `/api/admin/posts/${postId}`
      : `/api/admin/comments/${target.commentId}`;
  return { path, body: { hidden: op === 'hide' }, failed: FAILED[op][target.kind] };
}

// Ẩn / bỏ ẩn bài hoặc bình luận, đóng khảo sát, huỷ sự kiện (đều bắt buộc lý do). Xong thì tải lại chi tiết thay vì tự mô phỏng ở client — backend ẩn
// theo cả nhánh và bỏ ẩn chỉ đúng phần đã ẩn, tự đoán dễ lệch. Lỗi từ backend (vd "gỡ theo report — hoàn tác ở B1")
// hiện nguyên văn.
export function usePostModeration(
  postId: string | null,
  setError: (message: string | null) => void,
  load: () => Promise<void>,
) {
  const [pendingKey, setPendingKey] = React.useState<string | null>(null);
  async function apply(request: ModerationRequest, reason: string): Promise<boolean> {
    if (!postId) return false;
    const { path, body, failed } = requestCall(postId, request);
    setPendingKey(moderationKey(request.target));
    setError(null);
    try {
      await adminFetch(path, { method: 'PATCH', body: JSON.stringify({ ...body, reason }) });
      await load();
      return true;
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : failed);
      return false;
    } finally {
      setPendingKey(null);
    }
  }
  return { pendingKey, apply };
}
