'use client';

import * as React from 'react';

import { LoadingSpinner } from '@/components/admin-loading';
import type { SeedMediaItem, useSeedMedia } from '@/hooks/useSeedMedia';
import { durationLabel, SEED_MAX_MEDIA, SEED_MEDIA_ACCEPT } from '@/lib/seed-media';

type Media = ReturnType<typeof useSeedMedia>;

/** Ô chọn file ẩn bên trong 1 <label>: bấm label là mở hộp chọn ảnh / video. */
export function MediaFileInput({ media }: { media: Media }) {
  return (
    <input
      type="file"
      accept={SEED_MEDIA_ACCEPT}
      multiple
      className="sr-only"
      disabled={media.items.length >= SEED_MAX_MEDIA}
      onChange={(e) => {
        if (e.target.files?.length) void media.add([...e.target.files]);
        e.target.value = '';
      }}
    />
  );
}

// Ảnh / video đã chọn của bài khởi động (như app: ≤ 6 mục trộn) — chỉ hiện khi đã có; nút thêm nằm ở thanh công cụ.
// Kéo-thả file vào cả khung soạn bài cũng được (xem SeedPostComposer).
export function MediaThumbs({ media }: { media: Media }) {
  if (media.items.length === 0 && !media.error) return null;
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {media.items.map((item) => (
          <MediaThumb key={item.key} item={item} onRemove={() => media.remove(item.key)} />
        ))}
        {media.items.length > 0 && media.items.length < SEED_MAX_MEDIA ? (
          <label className="grid h-24 w-24 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-stone-300 text-xl text-stone-500 hover:border-stone-500">
            <span aria-hidden="true">＋</span>
            <span className="sr-only">Thêm ảnh / video</span>
            <MediaFileInput media={media} />
          </label>
        ) : null}
      </div>
      {media.error ? (
        <p role="alert" className="text-admin-red-text mt-1.5 text-xs">
          {media.error}
        </p>
      ) : null}
    </div>
  );
}

function MediaThumb({ item, onRemove }: { item: SeedMediaItem; onRemove: () => void }) {
  return (
    <div className="relative h-24 w-24 overflow-hidden rounded-xl bg-stone-100">
      {item.kind === 'video' ? (
        <video src={item.preview} muted preload="metadata" className="h-full w-full object-cover" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh xem trước tại máy (object URL)
        <img src={item.preview} alt="" className="h-full w-full object-cover" />
      )}
      {item.kind === 'video' && item.status !== 'uploading' ? <VideoBadge item={item} /> : null}
      {item.status === 'uploading' ? (
        <span className="absolute inset-0 grid place-items-center bg-white/60 text-xs font-semibold text-stone-800">
          {item.progress === undefined ? <LoadingSpinner /> : `${item.progress}%`}
        </span>
      ) : null}
      {item.status === 'error' ? (
        <span className="bg-admin-red/80 absolute inset-x-0 bottom-0 py-0.5 text-center text-[11px] font-semibold text-white">
          Tải lỗi
        </span>
      ) : null}
      <button
        type="button"
        onClick={onRemove}
        aria-label={item.kind === 'video' ? 'Bỏ video này' : 'Bỏ ảnh này'}
        className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-sm text-white hover:bg-black/80"
      >
        ×
      </button>
    </div>
  );
}

function VideoBadge({ item }: { item: SeedMediaItem }) {
  const ms = item.result?.kind === 'video' ? item.result.durationMs : null;
  return (
    <span className="absolute bottom-1 left-1 rounded bg-black/65 px-1.5 py-0.5 text-[11px] font-semibold text-white">
      ▶{ms ? ` ${durationLabel(ms)}` : ''}
    </span>
  );
}

/** Kéo-thả ảnh / video vào 1 vùng: trả cờ đang kéo + các handler gắn vào vùng đó. */
export function useMediaDrop(media: Media) {
  const [dragging, setDragging] = React.useState(false);
  const handlers = {
    onDragOver: (e: React.DragEvent) => {
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
    },
    onDrop: (e: React.DragEvent) => {
      if (!e.dataTransfer.files.length) return;
      e.preventDefault();
      setDragging(false);
      void media.add([...e.dataTransfer.files]);
    },
  };
  return { dragging, handlers };
}
