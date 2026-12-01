import type { ModerationCopy } from '@/components/hide-reason-dialog';
import type { AdminPostDetail } from '@/hooks/useAdminPosts';
import {
  isPostExtraOp,
  type ModerationOp,
  type ModerationRequest,
  type ModerationTarget,
  type PostExtraOp,
} from '@/hooks/usePostModeration';
import { eventIsOver } from '@/lib/post-extras-format';

// Nội dung hộp xác nhận theo (ẩn | bỏ ẩn) × (bài | bình luận).
const COPY: Record<ModerationOp, Record<ModerationTarget['kind'], ModerationCopy>> = {
  hide: {
    post: {
      title: 'Ẩn bài đăng?',
      description: [
        'Bài đăng không còn hiển thị với người dùng nào.',
        'Tác giả nhận thông báo.',
        'Bỏ ẩn được sau đó ngay tại đây.',
      ],
      confirmLabel: 'Ẩn bài đăng',
    },
    comment: {
      title: 'Ẩn bình luận?',
      description: [
        'Bình luận và mọi trả lời của nó không còn hiển thị với ai.',
        'Bỏ ẩn được sau đó ngay tại đây.',
      ],
      confirmLabel: 'Ẩn bình luận',
    },
  },
  unhide: {
    post: {
      title: 'Bỏ ẩn bài đăng?',
      description: [
        'Bài trở lại trạng thái trước khi ẩn (đang hiện, hoặc hết hạn nếu đã quá hạn).',
        'Chỉ bỏ ẩn được bài do admin ẩn ở đây — bài gỡ theo report thì hoàn tác ở B1.',
      ],
      confirmLabel: 'Bỏ ẩn bài đăng',
      danger: false,
    },
    comment: {
      title: 'Bỏ ẩn bình luận?',
      description: [
        'Hiện lại bình luận và đúng các trả lời đã ẩn cùng lần đó.',
        'Nhánh chủ bài tự ẩn và bình luận còn report "Đã xử lý" vẫn giữ ẩn.',
      ],
      confirmLabel: 'Bỏ ẩn bình luận',
      danger: false,
    },
  },
};

// Đóng khảo sát / huỷ sự kiện thay tác giả: cả 2 đều không hoàn tác được.
const EXTRA_COPY: Record<PostExtraOp, ModerationCopy> = {
  close_poll: {
    title: 'Đóng khảo sát?',
    description: ['Không ai bình chọn thêm được.', 'Kết quả vẫn hiển thị.', 'Không mở lại được.'],
    confirmLabel: 'Đóng khảo sát',
  },
  cancel_event: {
    title: 'Huỷ sự kiện?',
    description: [
      'Người đã tham gia nhận thông báo.',
      'Bài hiện nhãn Đã huỷ thêm 24 giờ.',
      'Không hoàn tác được.',
    ],
    confirmLabel: 'Huỷ sự kiện',
  },
};

export function moderationCopy(request: ModerationRequest): ModerationCopy {
  return isPostExtraOp(request.op) ? EXTRA_COPY[request.op] : COPY[request.op][request.target.kind];
}

/** Thao tác riêng còn làm được trên bài đang hiện: khảo sát chưa đóng → đóng; sự kiện chưa huỷ / chưa kết thúc → huỷ. */
export function availableExtraOp(
  detail: Pick<AdminPostDetail, 'status' | 'poll' | 'event'>,
  now: Date,
): PostExtraOp | null {
  if (detail.status !== 'active') return null;
  if (detail.poll && !detail.poll.closed) return 'close_poll';
  if (detail.event && !eventIsOver(detail.event, now)) return 'cancel_event';
  return null;
}
