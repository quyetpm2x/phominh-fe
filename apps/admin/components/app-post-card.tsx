'use client';

import * as React from 'react';

import { AppAvatar } from '@/components/app-avatar';
import { AppPostStats } from '@/components/app-post-stats';
import { ImageLightbox } from '@/components/image-lightbox';
import { PostMediaStrip, type StripMedia } from '@/components/post-media-strip';
import { StickerMedia } from '@/components/sticker-media';
import { POST_TOPIC_LABELS } from '@/lib/post-topics';
import { relativeTime } from '@/lib/relative-time';

export interface AppPostCardPost {
  content: string;
  createdAt: string;
  topic: string;
  gifId?: string | null;
  likeIcon?: string;
  likeGifId?: string | null;
  addressText?: string | null;
  /** Ảnh + video theo thứ tự (StripMedia). */
  images: StripMedia[];
}

// 1 bài đăng dựng lại đúng như thẻ bài trên app (thẻ trắng bo lớn: avatar + tên + thời gian tương đối, nhãn chủ đề, nội
// dung, GIF, ảnh, dòng địa chỉ, hàng thích / bình luận / lượt xem) — người kiểm duyệt thấy đúng thứ người dùng thấy.
// `authorName` là tên CÔNG KHAI (bài ẩn danh thì là biệt danh); thông tin chỉ admin biết đặt ngoài thẻ.
export function AppPostCard({
  post,
  authorName,
  avatarUrl,
  stats,
  extra,
  footer,
}: {
  post: AppPostCardPost;
  authorName: string;
  avatarUrl?: string | null;
  stats?: { votes: number; comments: number; views?: number };
  /** Khối riêng của loại bài (khảo sát / sự kiện), đặt ngay dưới nội dung như trên app. */
  extra?: React.ReactNode;
  /** Phần chỉ admin thấy, nằm chung thẻ, ngăn với bài bằng 1 đường kẻ. */
  footer?: React.ReactNode;
}) {
  const [zoomed, setZoomed] = React.useState<string | null>(null);
  return (
    <article className="flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-[0_1px_3px_rgba(28,25,23,0.08)]">
      <AuthorHeader name={authorName} avatarUrl={avatarUrl} createdAt={post.createdAt} />
      <div>
        <span className="bg-admin-wine inline-block rounded-md px-2.5 py-1 text-[13px] font-semibold text-white ring-1 ring-inset ring-white/60">
          {POST_TOPIC_LABELS[post.topic] ?? post.topic}
        </span>
      </div>
      {post.content ? (
        <p className="whitespace-pre-wrap break-words text-[17px] leading-relaxed text-[#1C1917]">
          {post.content}
        </p>
      ) : null}
      {extra}
      {post.gifId ? <StickerMedia id={post.gifId} size={140} /> : null}
      <PostMediaStrip images={post.images} onZoom={setZoomed} />
      {post.addressText ? <PostAddress text={post.addressText} /> : null}
      {stats ? (
        <AppPostStats
          likeIcon={post.likeIcon}
          likeGifId={post.likeGifId}
          votes={stats.votes}
          comments={stats.comments}
          views={stats.views}
        />
      ) : null}
      {footer ? (
        <div className="-mx-4 -mb-4 border-t border-stone-200 px-4 pb-4 pt-3">{footer}</div>
      ) : null}
      {zoomed && <ImageLightbox src={zoomed} onClose={() => setZoomed(null)} />}
    </article>
  );
}

function PostAddress({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[15px] text-[#57534E]">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="#2F80ED" aria-hidden="true">
        <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.500A2.500 2.500 0 1 1 12 6.500a2.500 2.500 0 0 1 0 5Z" />
      </svg>
      <span className="truncate">{text}</span>
    </div>
  );
}

function AuthorHeader({
  name,
  avatarUrl,
  createdAt,
}: {
  name: string;
  avatarUrl?: string | null;
  createdAt: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <AppAvatar name={name} url={avatarUrl} size={44} />
      <div className="min-w-0">
        <div className="truncate text-[17px] font-bold leading-tight text-[#1C1917]">{name}</div>
        <time
          dateTime={createdAt}
          title={new Date(createdAt).toLocaleString('vi-VN', {
            timeZone: 'Asia/Ho_Chi_Minh',
          })}
          className="mt-0.5 block text-sm text-[#57534E]"
        >
          {relativeTime(createdAt)}
        </time>
      </div>
    </div>
  );
}
