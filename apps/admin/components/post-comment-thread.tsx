'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AppAvatar } from '@/components/app-avatar';
import { CommentMedia } from '@/components/comment-media';
import { IdChip } from '@/components/id-chip';
import { Pill } from '@/components/pill';
import type { AdminCommentNode } from '@/hooks/useAdminPosts';
import type { ModerationOp } from '@/hooks/usePostModeration';
import { formatDateTime } from '@/lib/format-time';
import { displayName } from '@/lib/post-detail-labels';
import { isAnonymous, publicName } from '@/lib/public-name';
import { relativeTime } from '@/lib/relative-time';

interface ThreadProps {
  /** Bình luận đang ẩn / bỏ ẩn (khoá nút). */
  pendingCommentId: string | null;
  /** Bình luận cần chú ý (đang bị báo cáo): viền nổi + tự cuộn tới. */
  highlightCommentId?: string;
  onModerate: (id: string, op: ModerationOp) => void;
}

// Đường nối cha → con kiểu dòng thời gian: 1 đường dọc chạy từ dưới avatar cha (tâm avatar 34px → x=16..18px), mỗi
// trả lời rẽ vào tâm avatar của nó bằng 1 góc cong; đường dọc dừng ở trả lời cuối cùng, không chạy thừa xuống dưới.
const LINE = 'pointer-events-none absolute border-stone-200';

// Bình luận hiện như trong app: avatar + bong bóng (tên đậm, nội dung, sticker/ảnh), dòng phụ bên dưới (giờ, ẩn danh,
// đã ghim) kèm thao tác của admin; trả lời thụt vào thẳng mép chữ của bình luận cha.
export function PostCommentThread({
  comment,
  ...props
}: ThreadProps & { comment: AdminCommentNode }) {
  const replies = comment.replies;
  return (
    <div>
      <div className="relative">
        {replies.length > 0 ? (
          <span aria-hidden="true" className={cn(LINE, '-bottom-3 left-4 top-10 border-l-2')} />
        ) : null}
        <CommentRow comment={comment} {...props} />
      </div>
      {replies.length > 0 ? (
        <div className="mt-3 flex flex-col gap-3 pl-11">
          {replies.map((reply, index) => (
            <div key={reply.id} className="relative">
              {index < replies.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(LINE, '-bottom-3 -left-7 top-0 border-l-2')}
                />
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  LINE,
                  '-left-7 top-0 h-[18px] w-6 rounded-bl-xl border-b-2 border-l-2',
                )}
              />
              <PostCommentThread comment={reply} {...props} />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function CommentRow({
  comment: c,
  pendingCommentId,
  highlightCommentId,
  onModerate,
}: ThreadProps & { comment: AdminCommentNode }) {
  const highlighted = c.id === highlightCommentId;
  const row = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (highlighted) row.current?.scrollIntoView({ block: 'center' });
  }, [highlighted]);
  const anonymous = isAnonymous(c.displayMode);
  const name = publicName(c.displayMode, c.authorRealName, c.authorNickname);
  return (
    <div ref={row} className={cn('flex gap-2.5', c.isHidden && 'opacity-60')}>
      <AppAvatar name={name} url={anonymous ? null : c.authorAvatarUrl} size={34} />
      <div className="min-w-0 flex-1">
        {/* Như app: bình luận chữ nằm trong bong bóng kem; bình luận sticker không có nền. */}
        <div
          className={cn(
            'inline-block max-w-full rounded-[20px]',
            c.sticker ? 'px-1' : 'bg-[#FAFAF9] px-3 py-2',
            highlighted && 'ring-admin-red bg-admin-red-soft px-3 py-2 ring-2',
          )}
        >
          <div className="text-[15px] font-bold text-[#1C1917]">{name}</div>
          {c.content ? (
            <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-[#1C1917]">
              {c.content}
            </p>
          ) : null}
          <CommentMedia {...c} />
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 pl-3 text-xs text-stone-600">
          <span title={formatDateTime(c.createdAt)}>{relativeTime(c.createdAt)}</span>
          {anonymous && <span>Ẩn danh · thật: {displayName(c.authorRealName, null)}</span>}
          {c.isPinned && <span>Đã ghim</span>}
          <IdChip label="Mã" id={c.id} />
          {highlighted && <Pill tone="bad">Bị báo cáo</Pill>}
          {c.isHidden ? <Pill tone="bad">Đã bị ẩn</Pill> : null}
          <button
            type="button"
            disabled={pendingCommentId === c.id}
            onClick={() => onModerate(c.id, c.isHidden ? 'unhide' : 'hide')}
            className={cn(
              'font-semibold hover:underline disabled:opacity-40',
              c.isHidden ? 'text-stone-900' : 'text-admin-red',
            )}
          >
            {c.isHidden ? 'Bỏ ẩn' : 'Ẩn bình luận'}
          </button>
        </div>
      </div>
    </div>
  );
}
