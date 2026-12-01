'use client';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { PostCommentThread } from '@/components/post-comment-thread';
import type { AdminCommentRoot } from '@/hooks/useAdminPosts';
import type { usePostComments } from '@/hooks/usePostComments';
import type { ModerationOp } from '@/hooks/usePostModeration';
import { threadTree } from '@/lib/post-comments';

const MORE_BUTTON =
  'rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50';

// Phần bình luận của modal chi tiết bài: từng luồng (gốc + trả lời đã tải) dạng bong bóng như app, "Xem thêm trả lời" dưới
// luồng còn trả lời chưa tải, "Xem thêm bình luận" cuối danh sách. Dữ liệu + tải thêm ở usePostComments.
export function PostCommentsSection({
  commentCount,
  comments,
  pendingCommentId,
  highlightCommentId,
  onModerate,
}: {
  commentCount: number;
  comments: ReturnType<typeof usePostComments>;
  pendingCommentId: string | null;
  highlightCommentId?: string;
  onModerate: (commentId: string, op: ModerationOp) => void;
}) {
  const { list, loadingKey } = comments;
  return (
    <section className="rounded-3xl bg-white p-4">
      <h3 className="text-[15px] font-bold text-[#1C1917]">Bình luận ({commentCount})</h3>
      <AdminError message={comments.error} className="mt-2 rounded-lg px-3 py-2 text-sm" />
      {list === null ? (
        <AdminSkeleton rows={2} compact />
      ) : list.roots.length === 0 ? (
        <div className="mt-2 text-sm text-stone-600">Chưa có bình luận nào.</div>
      ) : (
        <div className="mt-3 flex flex-col gap-3.5">
          {list.roots.map((root) => (
            <div key={root.id} className="flex flex-col gap-2">
              <PostCommentThread
                comment={threadTree(root)}
                pendingCommentId={pendingCommentId}
                highlightCommentId={highlightCommentId}
                onModerate={onModerate}
              />
              {root.repliesNextCursor ? (
                <MoreReplies
                  root={root}
                  loading={loadingKey === root.id}
                  onMore={() => comments.loadMoreReplies(root)}
                />
              ) : null}
            </div>
          ))}
        </div>
      )}
      {list?.nextCursor ? (
        <div className="mt-4 flex justify-center">
          <LoadingButton
            type="button"
            loading={loadingKey === 'roots'}
            onClick={comments.loadMoreRoots}
            className={MORE_BUTTON}
          >
            Xem thêm bình luận
          </LoadingButton>
        </div>
      ) : null}
    </section>
  );
}

function MoreReplies({
  root,
  loading,
  onMore,
}: {
  root: AdminCommentRoot;
  loading: boolean;
  onMore: () => void;
}) {
  const remaining = Math.max(0, root.replyCount - root.replies.length);
  return (
    <div className="pl-11">
      <LoadingButton type="button" loading={loading} onClick={onMore} className={MORE_BUTTON}>
        {remaining > 0
          ? `Xem thêm ${remaining.toLocaleString('vi-VN')} trả lời`
          : 'Xem thêm trả lời'}
      </LoadingButton>
    </div>
  );
}
