import { cn } from '@pho-minh/ui';

import { PostThumb } from './post-thumb';

import { AppAvatar } from '@/components/app-avatar';
import { Pill } from '@/components/pill';
import type { AdminPostListItem } from '@/hooks/useAdminPosts';
import { formatDateTime } from '@/lib/format-time';
import { postTypeLabel } from '@/lib/post-extras-format';
import { postedAt } from '@/lib/post-list';
import { POST_TOPIC_LABELS } from '@/lib/post-topics';

// Cột: bài đăng · tác giả · tương tác · đăng lúc. Cố định độ rộng cột phụ để nội dung chiếm phần còn lại.
export const POST_GRID =
  'grid grid-cols-[minmax(0,1fr)_minmax(0,13rem)_7.5rem_5.5rem] items-center gap-4';

const num = (value: number) => value.toLocaleString('vi-VN');

// Cả dòng là 1 nút mở modal chi tiết (PostDetailModal) — link tác giả, mã người đăng, nút chép đã có trong modal.
export function PostRow({ post: p, onSelect }: { post: AdminPostListItem; onSelect: () => void }) {
  const { date, time } = postedAt(p.createdAt);
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        POST_GRID,
        'w-full border-b border-stone-100 px-5 py-3 text-left text-sm transition-colors last:border-0 hover:bg-stone-50 focus-visible:bg-stone-50',
        p.status === 'removed' && 'bg-stone-25',
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <PostThumb post={p} />
        <div className="min-w-0">
          <p
            className={cn(
              'line-clamp-2 break-words',
              p.content ? 'text-stone-900' : 'italic text-stone-600',
              p.status === 'removed' && 'text-stone-600 line-through decoration-stone-400',
            )}
          >
            {p.content || 'Không có nội dung chữ'}
          </p>
          <PostMeta post={p} />
        </div>
      </div>
      <div className="flex min-w-0 items-center gap-2.5" title={`Mã người đăng: ${p.authorId}`}>
        <AppAvatar name={p.authorName} size={28} />
        <span className="min-w-0">
          <span className="block truncate font-medium text-stone-900">{p.authorName}</span>
          {p.authorNickname ? (
            <span className="block truncate text-xs text-stone-600">“{p.authorNickname}”</span>
          ) : null}
        </span>
      </div>
      <Engagement post={p} />
      <div className="text-right tabular-nums">
        <span className="block text-stone-900">{date}</span>
        <span className="block text-xs text-stone-600">{time}</span>
      </div>
    </button>
  );
}

const HEART =
  'M8 13.5s-5-3-5-6.75A2.75 2.75 0 0 1 8 5a2.75 2.75 0 0 1 5 1.75C13 10.5 8 13.5 8 13.5Z';
const BUBBLE =
  'M3 4.5A1.5 1.5 0 0 1 4.5 3h7A1.5 1.5 0 0 1 13 4.5v5a1.5 1.5 0 0 1-1.5 1.5H7l-3 2.5V11h.5A1.5 1.5 0 0 1 3 9.5v-5Z';

// Tym + bình luận dạng icon gọn; số 0 nhạt hẳn để mắt chỉ dừng ở bài có tương tác.
function Engagement({ post: p }: { post: AdminPostListItem }) {
  const items = [
    { label: 'lượt thích', value: p.voteCount, path: HEART },
    { label: 'bình luận', value: p.commentCount, path: BUBBLE },
  ];
  return (
    <div className="flex justify-end gap-3.5 text-sm tabular-nums">
      {items.map((item) => (
        <span
          key={item.label}
          title={`${num(item.value)} ${item.label}`}
          className={cn(
            'inline-flex items-center gap-1',
            item.value ? 'text-stone-800' : 'text-stone-300',
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          >
            <path d={item.path} />
          </svg>
          <span className={item.value ? 'font-semibold' : ''}>{num(item.value)}</span>
          <span className="sr-only">{item.label}</span>
        </span>
      ))}
    </div>
  );
}

// Dòng phụ: trạng thái (chỉ khi không còn hiện), loại bài, chủ đề, ẩn danh, GIF, giờ sự kiện, bài khởi động.
function PostMeta({ post: p }: { post: AdminPostListItem }) {
  const typeLabel = postTypeLabel(p.postType);
  const parts = [
    POST_TOPIC_LABELS[p.topic] ?? p.topic,
    p.displayMode === 'nickname' ? 'Ẩn danh' : null,
    p.gifId ? 'GIF' : null,
    p.eventStartsAt ? `Bắt đầu ${formatDateTime(p.eventStartsAt)}` : null,
  ].filter(Boolean);
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-600">
      {p.status === 'removed' ? (
        <Pill tone="bad" className="px-2 py-0.5">
          Đã gỡ
        </Pill>
      ) : null}
      {p.status === 'expired' ? (
        <Pill tone="neutral" className="px-2 py-0.5">
          Hết hạn
        </Pill>
      ) : null}
      {typeLabel ? (
        <span className="text-primary bg-primary-soft-100 rounded px-1.5 py-0.5 font-semibold">
          {typeLabel}
        </span>
      ) : null}
      <span>{parts.join(' · ')}</span>
      {p.isSeeded ? (
        <span className="text-admin-amber-text font-medium">Bài khởi động (admin)</span>
      ) : null}
    </div>
  );
}
