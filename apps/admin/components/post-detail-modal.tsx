'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { useAnimatedClose } from '@/components/admin-dialog';
import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, SkeletonBlock } from '@/components/admin-loading';
import { HideReasonDialog } from '@/components/hide-reason-dialog';
import { IdGroup } from '@/components/id-chip';
import { PostDetailBody } from '@/components/post-detail-body';
import { ModalFooter } from '@/components/post-detail-footer';
import { availableExtraOp, moderationCopy } from '@/components/post-moderation-copy';
import { useAdminPostDetail, type AdminPostDetail } from '@/hooks/useAdminPosts';
import { usePostComments } from '@/hooks/usePostComments';
import {
  moderationKey,
  type ModerationOp,
  type ModerationRequest,
  type PostExtraOp,
} from '@/hooks/usePostModeration';

/**
 * Cờ "đã đổi gì trong modal": `afterApply` nối sau 1 thao tác, thành công thì bật cờ; ẩn / bỏ ẩn bình luận thì làm mới đúng
 * luồng đó (giữ các trang bình luận đã tải).
 */
function useChangeFlag(refreshThread: (commentId: string) => Promise<void>) {
  const changed = React.useRef(false);
  const afterApply = React.useCallback(
    (request: ModerationRequest, ok: boolean) => {
      if (!ok) return false;
      changed.current = true;
      if (request.target.kind === 'comment') void refreshThread(request.target.commentId);
      return true;
    },
    [refreshThread],
  );
  return [changed, afterApply] as const;
}

// Modal chi tiết 1 bài đăng — mở từ click 1 dòng trong bảng quản lý bài đăng (mục 120). Ảnh/bình
// luận là dữ liệu THẬT. Ẩn
// bài/bình luận, đóng khảo sát, huỷ sự kiện đều bắt buộc ghi lý do trước khi gọi API (HidePostDto/HideCommentDto phía backend
// từ chối nếu thiếu — dialog ở đây chỉ là UX, backend mới là chốt chặn thật). Bấm nền tối ngoài hộp → đóng; đang mở hộp hỏi
// lý do ẩn thì không (tránh mất lý do đang gõ). Thân modal nền kem "bảng tin" như Dòng tin của app, thẻ bài trắng nổi lên trên.
export function PostDetailModal({
  postId,
  highlightCommentId,
  onClose,
}: {
  postId: string;
  /** Bình luận đang bị báo cáo: làm nổi và cuộn tới trong danh sách. */
  highlightCommentId?: string;
  /** `changed`: trong lúc mở có ẩn / hiện lại bài hay bình luận, đóng khảo sát, huỷ sự kiện — nơi gọi chỉ tải lại danh sách khi true. */
  onClose: (changed: boolean) => void;
}) {
  const { detail, error, loading, pendingKey, apply } = useAdminPostDetail(postId);
  const comments = usePostComments(detail, highlightCommentId);
  const [changed, afterApply] = useChangeFlag(comments.refreshThread);
  const [request, setRequest] = React.useState<ModerationRequest | null>(null);
  const { closing, requestClose } = useAnimatedClose(() => onClose(changed.current));

  return (
    <ModalFrame
      closing={closing}
      onBackdrop={request ? undefined : () => requestClose()}
      overlay={
        request && (
          <HideReasonDialog
            loading={pendingKey === moderationKey(request.target)}
            {...moderationCopy(request)}
            onConfirm={(reason) => apply(request, reason).then((ok) => afterApply(request, ok))}
            onClose={() => setRequest(null)}
          />
        )
      }
    >
      <ModalHeader
        ids={detail ? { postId: detail.id, authorId: detail.authorId } : null}
        loading={!detail && !error}
        onClose={() => requestClose()}
      />
      <div className="overflow-y-auto bg-[#F4EFE9] px-4 py-4">
        <AdminError message={error} />
        {error && !detail ? null : loading || !detail ? (
          <AdminSkeleton />
        ) : (
          <PostDetailBody
            detail={detail}
            comments={comments}
            pendingCommentId={pendingKey}
            highlightCommentId={highlightCommentId}
            onModerateComment={(commentId, op) =>
              setRequest({ target: { kind: 'comment', commentId }, op })
            }
          />
        )}
      </div>
      <PostFooter
        detail={detail}
        failed={!!error}
        onModerate={(op) => setRequest({ target: { kind: 'post' }, op })}
      />
    </ModalFrame>
  );
}

// Khung modal: nền tối + hộp trắng, mở/đóng có hiệu ứng (lớp CSS ở app/globals.css). `overlay` nằm trên hộp (hộp hỏi lý do ẩn).
function ModalFrame({
  closing,
  onBackdrop,
  overlay,
  backdropClassName = 'z-40 bg-black/50 py-8',
  panelClassName = 'flex max-h-full max-w-lg flex-col overflow-hidden',
  children,
}: {
  closing: boolean;
  /** Bấm đúng vào nền (không phải hộp bên trong) thì gọi. */
  onBackdrop?: () => void;
  overlay?: React.ReactNode;
  backdropClassName?: string;
  panelClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      onClick={(event) => {
        if (event.target === event.currentTarget) onBackdrop?.();
      }}
      className={cn(
        'fixed inset-0 flex items-center justify-center px-4',
        backdropClassName,
        closing ? 'admin-overlay-out' : 'admin-overlay-in',
      )}
    >
      <div
        className={cn(
          'border-border w-full rounded-xl border bg-white shadow-xl',
          panelClassName,
          closing ? 'admin-modal-out' : 'admin-modal-in',
        )}
      >
        {children}
      </div>
      {overlay}
    </div>
  );
}

// Đầu modal: tiêu đề + mã bài / người đăng (luôn thấy, không phải cuộn xuống) + nút đóng.
function ModalHeader({
  ids,
  loading,
  onClose,
}: {
  ids: { postId: string; authorId: string } | null;
  /** Chưa có chi tiết bài → khung xương đúng chỗ dòng mã bài / người đăng. */
  loading: boolean;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-stone-100 px-5 py-3.5">
      <div className="min-w-0 flex-1">
        <h2 className="text-base font-semibold text-stone-900">Chi tiết bài đăng</h2>
        {ids ? (
          <IdGroup
            className="mt-1.5"
            items={[
              { label: 'Bài', id: ids.postId },
              { label: 'Người đăng', id: ids.authorId },
            ]}
          />
        ) : loading ? (
          <SkeletonBlock label="Đang tải mã bài" className="mt-1.5 h-6 w-72 max-w-full" />
        ) : null}
      </div>
      <button
        autoFocus
        aria-label="Đóng chi tiết bài đăng"
        type="button"
        onClick={onClose}
        className="grid size-9 shrink-0 place-items-center rounded-full text-stone-700 transition-colors hover:bg-stone-100 hover:text-stone-900"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          className="size-4"
        >
          <path d="m4 4 8 8M12 4l-8 8" />
        </svg>
      </button>
    </div>
  );
}

/** Chân modal; lúc đang tải là khung xương cao bằng chân thật (trạng thái + câu giải thích + nút) để modal không nhảy. */
function PostFooter({
  detail,
  failed,
  onModerate,
}: {
  detail: AdminPostDetail | null;
  /** Tải lỗi mà chưa có bài → không có chân. */
  failed: boolean;
  onModerate: (op: ModerationOp | PostExtraOp) => void;
}) {
  if (detail) {
    return (
      <ModalFooter
        status={detail.status}
        expiresAt={detail.expiresAt ?? null}
        extraOp={availableExtraOp(detail, new Date())}
        onModerate={onModerate}
      />
    );
  }
  if (failed) return null;
  return (
    <div
      role="status"
      aria-label="Đang tải trạng thái bài"
      className="flex items-center gap-4 border-t border-stone-200 bg-white px-5 py-3.5"
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        <SkeletonBlock label="" className="block h-4 w-24" />
        <SkeletonBlock label="" className="block h-3.5 w-56 max-w-full" />
      </div>
      <SkeletonBlock label="" className="h-9 w-28 rounded-lg" />
    </div>
  );
}
