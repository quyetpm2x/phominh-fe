'use client';
import Image from 'next/image';
import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton, SkeletonBlock } from '@/components/admin-loading';
import { Pill } from '@/components/pill';
import { useAdminUserPosts, type AdminUserPost } from '@/hooks/useAdminUserPosts';
import { useUserPostAutoLoad } from '@/hooks/useUserPostAutoLoad';
import { useUserPostWindow } from '@/hooks/useUserPostWindow';
import { STATUS_LABEL, STATUS_TONE } from '@/lib/post-detail-labels';
import { USER_POST_ROW_HEIGHT } from '@/lib/user-post-window';

export function UserPostsPanel({
  userId,
  onOpenPost,
}: {
  userId: string;
  onOpenPost: (id: string) => void;
}) {
  const feed = useAdminUserPosts(userId);
  const sentinel = useUserPostAutoLoad(
    feed.loaded && feed.hasMore && !feed.loading && !feed.error,
    feed.loadMore,
  );
  return (
    <section aria-busy={feed.loading}>
      <p className="mb-3 flex items-baseline gap-2 text-sm text-stone-600">
        {feed.total !== null ? (
          <span>
            <span className="font-semibold tabular-nums text-stone-900">
              {feed.total.toLocaleString('vi-VN')}
            </span>{' '}
            bài
          </span>
        ) : feed.loading ? (
          <SkeletonBlock label="" className="h-5 w-14 self-center" />
        ) : null}
        <span className="ml-auto text-xs">Mới nhất trước</span>
      </p>
      {feed.loading && !feed.loaded ? <AdminSkeleton rows={5} /> : null}
      {feed.loaded && feed.items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 py-8 text-center text-sm text-stone-600">
          Người dùng chưa có bài viết nào.
        </p>
      ) : null}
      <UserPostList items={feed.items} onOpenPost={onOpenPost} />
      <div ref={sentinel} aria-hidden="true" className="h-px" />
      <UserPostLoadStatus feed={feed} />
    </section>
  );
}

function UserPostList({
  items,
  onOpenPost,
}: {
  items: AdminUserPost[];
  onOpenPost: (id: string) => void;
}) {
  const window = useUserPostWindow(items.length);
  if (items.length === 0) return <div ref={window.list} />;
  const rows = Array.from({ length: window.end - window.start }, (_, i) => window.start + i);
  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div
        ref={window.list}
        role="list"
        aria-label="Bài viết đã tải"
        className="relative"
        style={{ height: window.height }}
      >
        {rows.map((row) => {
          const post = items[row];
          if (!post) return null;
          return (
            <div
              key={post.id}
              role="listitem"
              aria-posinset={row + 1}
              aria-setsize={items.length}
              className="absolute inset-x-0"
              style={{ top: row * USER_POST_ROW_HEIGHT, height: USER_POST_ROW_HEIGHT }}
            >
              <UserPostRow
                post={post}
                last={row === items.length - 1}
                onOpen={() => onOpenPost(post.id)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function UserPostLoadStatus({ feed }: { feed: ReturnType<typeof useAdminUserPosts> }) {
  return (
    <div className="mt-3 text-center text-xs text-stone-600">
      <AdminError message={feed.error} />
      {feed.loading && feed.loaded ? <AdminSkeleton rows={2} compact /> : null}
      {feed.error ? (
        <LoadingButton
          type="button"
          onClick={() => void feed.retry()}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-900 hover:border-stone-400"
        >
          Thử tải lại bài viết
        </LoadingButton>
      ) : null}
      {!feed.loading && !feed.error && feed.hasMore ? (
        <LoadingButton
          type="button"
          onClick={() => void feed.loadMore()}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-900 hover:border-stone-400"
        >
          Tải thêm bài viết
        </LoadingButton>
      ) : null}
      {/* Ít bài thì nhìn là thấy hết — chỉ báo "đã hết" khi danh sách đủ dài để phải cuộn. */}
      {feed.loaded && !feed.hasMore && feed.items.length > 5 ? (
        <p>Đã xem hết {feed.items.length.toLocaleString('vi-VN')} bài viết</p>
      ) : null}
      {feed.items.length > 0 && feed.hasMore ? (
        <p className="mt-2">
          Đã tải {feed.items.length.toLocaleString('vi-VN')} bài · Cuộn xuống để xem thêm
        </p>
      ) : null}
    </div>
  );
}

// 1 bài = 1 dòng: ảnh đầu (hoặc ô chữ khi bài không ảnh) · 2 dòng nội dung · dòng phụ (giờ, tương tác, ảnh, biệt danh).
// "Đang hiện" là mặc định nên không gắn nhãn; chỉ bài đã gỡ / hết hạn mới có nhãn màu.
function UserPostRow({
  post,
  last,
  onOpen,
}: {
  post: AdminUserPost;
  last: boolean;
  onOpen: () => void;
}) {
  const facts = [
    formatPostTime(post.createdAt),
    `${post.voteCount.toLocaleString('vi-VN')} thích`,
    `${post.commentCount.toLocaleString('vi-VN')} bình luận`,
    post.imageCount > 1 ? `${post.imageCount} ảnh` : null,
    post.displayMode === 'nickname' ? 'Đăng bằng biệt danh' : null,
  ].filter(Boolean);
  return (
    <button
      type="button"
      data-post-id={post.id}
      onClick={onOpen}
      className={`hover:bg-stone-25 focus-visible:bg-stone-25 group flex h-full w-full items-center gap-4 px-4 text-left transition-colors ${last ? '' : 'border-b border-stone-100'}`}
    >
      <PostThumb url={post.previewUrl} />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 break-words text-sm leading-5 text-stone-900">
          {post.content || 'Bài viết chỉ có ảnh / sticker'}
        </span>
        <span className="mt-1 block truncate text-xs tabular-nums text-stone-600">
          {facts.join(' · ')}
        </span>
      </span>
      {post.status !== 'active' ? (
        <Pill tone={STATUS_TONE[post.status]}>{STATUS_LABEL[post.status]}</Pill>
      ) : null}
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4 shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-stone-700"
      >
        <path d="m6 3.5 4.5 4.5L6 12.5" />
      </svg>
    </button>
  );
}

function PostThumb({ url }: { url: string | null }) {
  return url ? (
    <Image
      src={url}
      width={60}
      height={60}
      unoptimized
      alt=""
      loading="lazy"
      className="size-[60px] shrink-0 rounded-lg object-cover"
    />
  ) : (
    <span
      aria-hidden="true"
      className="grid size-[60px] shrink-0 place-items-center rounded-lg bg-stone-50 text-lg font-semibold text-stone-400"
    >
      Aa
    </span>
  );
}

/** "16:51 3/11/2026" — bỏ giây (vô nghĩa khi quét danh sách), giờ đặt trước cho dễ so trong cùng ngày. */
function formatPostTime(iso: string): string {
  const date = new Date(iso);
  const time = date.toLocaleTimeString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${time} ${date.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`;
}
