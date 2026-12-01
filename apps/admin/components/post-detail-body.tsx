'use client';

import { AppPostCard } from '@/components/app-post-card';
import { PostCommentsSection } from '@/components/post-comments-section';
import { AdminEventBlock } from '@/components/post-extras/admin-event-block';
import { AdminPollBlock } from '@/components/post-extras/admin-poll-block';
import { PostMetadata } from '@/components/post-metadata';
import type { AdminPostDetail } from '@/hooks/useAdminPosts';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import type { usePostComments } from '@/hooks/usePostComments';
import type { ModerationOp } from '@/hooks/usePostModeration';
import { displayName } from '@/lib/post-detail-labels';
import { isAnonymous, publicName } from '@/lib/public-name';

// Thân modal chi tiết, dựng như màn chi tiết bài trên app: nền "bảng tin" kem, thẻ bài trắng, bên dưới là bình luận dạng
// bong bóng (phân trang, PostCommentsSection). Giữa 2 phần là khối khảo sát / sự kiện (nếu có) và dải thông tin CHỈ admin thấy (người đăng thật, giờ đăng…); mã bài / người đăng ở đầu modal.
// Trạng thái bài nằm ở chân modal, không lặp lại ở đây.
export function PostDetailBody({
  detail,
  comments,
  pendingCommentId,
  highlightCommentId,
  onModerateComment,
}: {
  detail: AdminPostDetail;
  comments: ReturnType<typeof usePostComments>;
  pendingCommentId: string | null;
  highlightCommentId?: string;
  onModerateComment: (commentId: string, op: ModerationOp) => void;
}) {
  const anonymous = isAnonymous(detail.displayMode);
  return (
    <div className="flex flex-col gap-3">
      <AppPostCard
        post={detail}
        authorName={publicName(detail.displayMode, detail.authorRealName, detail.authorNickname)}
        // Bài ẩn danh trên app không hiện ảnh đại diện thật.
        avatarUrl={anonymous ? null : detail.authorAvatarUrl}
        stats={{ votes: detail.voteCount, comments: detail.commentCount, views: detail.viewCount }}
      />
      {detail.poll ? <AdminPollBlock poll={detail.poll} /> : null}
      {detail.event ? <AdminEventBlock event={detail.event} /> : null}
      <AdminOnlyInfo detail={detail} />
      <PostCommentsSection
        commentCount={detail.commentCount}
        comments={comments}
        pendingCommentId={pendingCommentId}
        highlightCommentId={highlightCommentId}
        onModerate={onModerateComment}
      />
    </div>
  );
}

function AdminOnlyInfo({ detail }: { detail: AdminPostDetail }) {
  const openUser = useAdminUserModal();
  return (
    <section
      aria-label="Thông tin chỉ admin thấy"
      className="border-border flex flex-col gap-2 rounded-2xl border border-dashed bg-white/70 p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-stone-600">
          Người đăng:{' '}
          <button
            type="button"
            onClick={() => openUser(detail.authorId)}
            className="text-primary font-semibold hover:underline"
          >
            {displayName(detail.authorRealName, detail.authorNickname)}
          </button>
        </span>
      </div>
      <PostMetadata post={detail} />
    </section>
  );
}
