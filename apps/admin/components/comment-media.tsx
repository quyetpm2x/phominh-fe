'use client';

import * as React from 'react';

import { ImageLightbox } from '@/components/image-lightbox';
import { StickerMedia } from '@/components/sticker-media';

// Tệp đính kèm của 1 bình luận, hiện như trong app: sticker / GIF thật, ảnh (bấm để phóng to), hoặc video.
export function CommentMedia({
  mediaKind,
  mediaUrl,
  mediaThumbUrl,
  sticker,
}: {
  mediaKind: string | null;
  mediaUrl: string | null;
  mediaThumbUrl: string | null;
  sticker?: string | null;
}) {
  const [zoomed, setZoomed] = React.useState(false);
  if (sticker)
    return (
      <div className="mt-1.5">
        <StickerMedia id={sticker} />
      </div>
    );
  if (!mediaUrl) return null;
  if (mediaKind === 'video')
    return (
      <video
        controls
        preload="none"
        poster={mediaThumbUrl ?? undefined}
        src={mediaUrl}
        className="mt-1.5 max-h-72 max-w-full rounded-2xl"
        aria-label="Video bình luận"
      />
    );
  return (
    <>
      <button
        type="button"
        onClick={() => setZoomed(true)}
        aria-label="Phóng to ảnh bình luận"
        className="mt-1.5 block cursor-zoom-in overflow-hidden rounded-2xl transition hover:opacity-90"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- URL ảnh bình luận từ storage */}
        <img
          src={mediaUrl}
          alt="Ảnh bình luận"
          loading="lazy"
          className="max-h-72 max-w-full object-contain"
        />
      </button>
      {zoomed && <ImageLightbox src={mediaUrl} onClose={() => setZoomed(false)} />}
    </>
  );
}
