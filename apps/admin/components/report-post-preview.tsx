'use client';

import * as React from 'react';

import { AppAvatar } from '@/components/app-avatar';
import { IdGroup } from '@/components/id-chip';
import { Pill } from '@/components/pill';
import { PostDetailModal } from '@/components/post-detail-modal';
import { StickerMedia } from '@/components/sticker-media';
import type { ReportPost } from '@/hooks/useReportQueue';
import { formatDateTime } from '@/lib/format-time';
import { displayName } from '@/lib/post-detail-labels';
import { postTypeLabel } from '@/lib/post-extras-format';
import { POST_TOPIC_LABELS } from '@/lib/post-topics';
import { isAnonymous, publicName } from '@/lib/public-name';

// Bài bị báo cáo, dạng gọn: tác giả + chủ đề, nội dung, ảnh nhỏ (bấm mở bài đầy đủ), dòng thông tin chỉ admin cần (mã
// bài, giờ đăng, tên thật sau biệt danh…). Muốn xem đúng như app + bình luận thì mở modal chi tiết.
export function ReportPostPreview({ post }: { post: ReportPost }) {
  const [open, setOpen] = React.useState(false);
  const name = publicName(post.displayMode, post.author.realName, post.author.nickname);
  const typeLabel = postTypeLabel(post.postType);
  return (
    <div className="flex gap-3">
      <AppAvatar name={name} size={36} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className="font-semibold text-stone-900">{name}</span>
          <span className="bg-primary-soft-100 text-primary rounded px-1.5 py-0.5 text-xs font-medium">
            {POST_TOPIC_LABELS[post.topic] ?? post.topic}
          </span>
          {typeLabel ? <Pill tone="neutral">{typeLabel}</Pill> : null}
          {post.status === 'removed' ? <Pill tone="bad">Đã gỡ trước đó</Pill> : null}
        </p>
        {post.content ? (
          <p className="mt-1 line-clamp-4 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-stone-900">
            {post.content}
          </p>
        ) : null}
        {post.gifId ? <StickerMedia id={post.gifId} size={96} /> : null}
        <PostThumbs images={post.images} onOpen={() => setOpen(true)} />
        <IdGroup
          className="mt-3"
          items={[
            { label: 'Bài', id: post.id },
            { label: 'Người đăng', id: post.author.id },
          ]}
        />
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-stone-600">
          <span>Đăng {formatDateTime(post.createdAt)}</span>
          {isAnonymous(post.displayMode) ? (
            <span>Ẩn danh · thật: {displayName(post.author.realName, post.author.nickname)}</span>
          ) : null}
          {post.isLibraryPhoto ? <span>Ảnh thư viện</span> : null}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="text-primary ml-auto text-sm font-semibold hover:underline"
          >
            Xem bài & bình luận
          </button>
        </div>
      </div>
      {open && <PostDetailModal postId={post.id} onClose={() => setOpen(false)} />}
    </div>
  );
}

/** Tối đa 4 ảnh nhỏ (video hiện ảnh bìa + ▶); ảnh thứ 4 phủ "+N" khi còn nữa. Bấm ảnh nào cũng mở bài đầy đủ (xem ảnh lớn ở đó). */
function PostThumbs({
  images,
  onOpen,
}: {
  images: { url: string; kind?: string; thumbUrl?: string | null }[];
  onOpen: () => void;
}) {
  if (images.length === 0) return null;
  return (
    <div className="mt-2 flex gap-1.5">
      {images.slice(0, 4).map((image, index) => (
        <button
          key={image.url}
          type="button"
          onClick={onOpen}
          aria-label={`Xem ${image.kind === 'video' ? 'video' : 'ảnh'} ${index + 1} trong bài đầy đủ`}
          className="relative size-20 overflow-hidden rounded-lg bg-stone-100"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh từ storage, domain động */}
          <img
            src={image.thumbUrl ?? image.url}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
          {image.kind === 'video' ? (
            <span
              aria-hidden="true"
              className="absolute inset-0 grid place-items-center text-lg text-white drop-shadow"
            >
              ▶
            </span>
          ) : null}
          {index === 3 && images.length > 4 ? (
            <span className="absolute inset-0 grid place-items-center bg-black/50 text-sm font-semibold text-white">
              +{images.length - 4}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}
