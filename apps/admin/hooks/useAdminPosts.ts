import * as React from 'react';

import { useAdminResource } from '@/hooks/useAdminResource';
import { usePostModeration } from '@/hooks/usePostModeration';
import type { AdminPostEvent, AdminPostPoll, PostType } from '@/lib/post-extras-format';

export interface AdminPostListItem {
  id: string;
  content: string;
  postType: PostType;
  /** Giờ bắt đầu nếu là bài sự kiện, còn lại null. */
  eventStartsAt: string | null;
  status: 'active' | 'removed' | 'expired';
  authorId: string;
  authorName: string;
  // Admin thấy cả biệt danh để đối chiếu bài ẩn danh với người đăng khi kiểm duyệt.
  authorNickname: string | null;
  topic: string;
  displayMode: string;
  gifId: string | null;
  likeIcon: string;
  likeGifId: string | null;
  isLibraryPhoto: boolean;
  expiresAt: string | null;
  imageCount: number;
  /** Ảnh bìa mục ảnh / video đầu tiên (thumbnail) — null nếu bài không có ảnh. */
  coverUrl: string | null;
  coverKind: 'image' | 'video' | null;
  voteCount: number;
  commentCount: number;
  isSeeded: boolean;
  createdAt: string;
}

/** 1 bình luận phẳng (parentCommentId để dựng cây — lib/post-comments.ts). */
export interface AdminComment {
  id: string;
  authorNickname: string | null;
  authorRealName: string | null;
  authorAvatarUrl: string | null;
  content: string;
  displayMode: string;
  isPinned: boolean;
  mediaKind: string | null;
  mediaUrl: string | null;
  mediaThumbUrl: string | null;
  sticker: string | null;
  isHidden: boolean;
  parentCommentId: string | null;
  createdAt: string;
}

/** Bình luận gốc + các trả lời đã tải (mọi cấp, phẳng, cũ trước); còn nữa thì repliesNextCursor. */
export interface AdminCommentRoot extends AdminComment {
  replyCount: number;
  replies: AdminComment[];
  repliesNextCursor: string | null;
}

/** Bình luận đã dựng cây để hiển thị. */
export type AdminCommentNode = AdminComment & { replies: AdminCommentNode[] };

export interface AdminPostDetail extends AdminPostListItem {
  authorRealName: string | null;
  authorAvatarUrl: string | null;
  addressText: string | null;
  viewCount: number;
  /** Ảnh + video theo thứ tự; video có ảnh bìa + thời lượng. */
  images: {
    id: string;
    kind: 'image' | 'video';
    url: string;
    thumbUrl: string | null;
    durationMs: number | null;
  }[];
  /** Trang đầu bình luận gốc; trang sau tải qua usePostComments. */
  comments: AdminCommentRoot[];
  commentsNextCursor: string | null;
  /** Chỉ có với bài khảo sát / sự kiện; bài thường là null. */
  poll: AdminPostPoll | null;
  event: AdminPostEvent | null;
}

// Chi tiết 1 bài đăng (ảnh + bình luận thật) + thao tác ẩn / đóng khảo sát / huỷ sự kiện — mở từ modal khi click 1 dòng trong
// danh sách.
export function useAdminPostDetail(postId: string | null) {
  const {
    data: detail,
    error,
    loading,
    reload,
  } = useAdminResource<AdminPostDetail>(postId ? `/api/admin/posts/${postId}` : null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  React.useEffect(() => setActionError(null), [postId]);
  const moderation = usePostModeration(postId, setActionError, reload);
  return { detail, error: error ?? actionError, loading, ...moderation };
}
