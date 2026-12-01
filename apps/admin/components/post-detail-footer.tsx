'use client';

import { cn } from '@pho-minh/ui';

import type { ModerationOp, PostExtraOp } from '@/hooks/usePostModeration';
import { STATUS_LABEL } from '@/lib/post-detail-labels';

const STATUS_DOT = {
  active: 'bg-admin-green',
  removed: 'bg-admin-red',
  expired: 'bg-stone-400',
} as const;

/** Câu giải thích trạng thái: người dùng app đang thấy gì. */
function statusNote(status: keyof typeof STATUS_LABEL, expiresAt: string | null): string {
  const date = expiresAt
    ? new Date(expiresAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
    : null;
  if (status === 'removed') return 'Người dùng app không còn thấy bài này.';
  if (status === 'expired')
    return date ? `Đã hết hạn lúc ${date}.` : 'Bài đã hết thời gian hiển thị.';
  return date
    ? `Người dùng đang thấy bài · hết hạn ${date}.`
    : 'Người dùng đang thấy bài trên Dòng tin.';
}

const EXTRA_LABEL: Record<PostExtraOp, string> = {
  close_poll: 'Đóng khảo sát',
  cancel_event: 'Huỷ sự kiện',
};

const PLAIN_BUTTON =
  'shrink-0 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-900 transition-colors hover:border-stone-400';

// Chân modal: chấm màu + trạng thái + câu giải thích bên trái; bên phải "Ẩn bài đăng" (đang hiện) hoặc "Bỏ ẩn" (đã gỡ —
// backend tự từ chối kèm lý do nếu bài do tác giả xoá / gỡ theo report). Bài hết hạn không có nút. `extraOp`: nút "Đóng
// khảo sát" / "Huỷ sự kiện" khi bài còn làm được việc đó.
export function ModalFooter({
  status,
  expiresAt,
  extraOp,
  onModerate,
}: {
  status: keyof typeof STATUS_LABEL;
  expiresAt: string | null;
  extraOp: PostExtraOp | null;
  onModerate: (op: ModerationOp | PostExtraOp) => void;
}) {
  return (
    <div className="flex items-center gap-4 border-t border-stone-200 bg-white px-5 py-3.5">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm font-semibold text-stone-900">
          <span aria-hidden="true" className={cn('size-2 rounded-full', STATUS_DOT[status])} />
          {STATUS_LABEL[status]}
        </p>
        <p className="mt-0.5 truncate text-xs text-stone-600">{statusNote(status, expiresAt)}</p>
      </div>
      {extraOp ? (
        <button type="button" onClick={() => onModerate(extraOp)} className={PLAIN_BUTTON}>
          {EXTRA_LABEL[extraOp]}
        </button>
      ) : null}
      {status === 'active' ? (
        <button
          type="button"
          onClick={() => onModerate('hide')}
          className="border-admin-red/40 text-admin-red-text hover:bg-admin-red/5 shrink-0 rounded-lg border bg-white px-4 py-2 text-sm font-semibold transition-colors"
        >
          Ẩn bài đăng
        </button>
      ) : status === 'removed' ? (
        <button type="button" onClick={() => onModerate('unhide')} className={PLAIN_BUTTON}>
          Bỏ ẩn
        </button>
      ) : null}
    </div>
  );
}
