'use client';

import * as React from 'react';

import { DEFAULT_ASPECT, mediaSizes } from '@/lib/post-media-layout';

/** Đo lại khi modal / cửa sổ đổi cỡ. */
function useWidth() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

export interface StripMedia {
  url: string;
  /** Không có = ảnh (dữ liệu cũ chỉ có url). */
  kind?: 'image' | 'video';
  thumbUrl?: string | null;
}

// Tỉ lệ thật đọc khi ảnh / video tải xong, trước đó tạm 0.8 (hơi dọc).
export function PostMediaStrip({
  images,
  onZoom,
}: {
  images: readonly StripMedia[];
  onZoom: (url: string) => void;
}) {
  const { ref, width } = useWidth();
  const [aspects, setAspects] = React.useState<Record<number, number>>({});
  const sizes = mediaSizes(
    images.map((_, index) => aspects[index] ?? DEFAULT_ASPECT),
    width || 1,
  );
  if (images.length === 0) return null;
  const aspectOf = (index: number) => (w: number, h: number) => {
    if (w && h) setAspects((old) => ({ ...old, [index]: w / h }));
  };
  return (
    <div
      ref={ref}
      className="-mx-4 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none]"
    >
      <div className="flex w-max snap-x snap-mandatory items-start gap-1.5">
        {images.map((item, index) => (
          <MediaTile
            key={item.url}
            item={item}
            label={`${item.kind === 'video' ? 'Video' : 'Ảnh'} ${index + 1} trên ${images.length}`}
            style={width ? sizes[index] : undefined}
            onSize={aspectOf(index)}
            onZoom={onZoom}
          />
        ))}
      </div>
    </div>
  );
}

const TILE =
  'shrink-0 snap-start overflow-hidden rounded-xl border border-black/15 bg-stone-100 transition';

function MediaTile({
  item,
  label,
  style,
  onSize,
  onZoom,
}: {
  item: StripMedia;
  label: string;
  style: React.CSSProperties | undefined;
  onSize: (width: number, height: number) => void;
  onZoom: (url: string) => void;
}) {
  if (item.kind === 'video') {
    return (
      <div style={style} className={`${TILE} bg-black`}>
        <video
          controls
          playsInline
          preload="metadata"
          poster={item.thumbUrl ?? undefined}
          src={item.url}
          aria-label={label}
          onLoadedMetadata={(e) => onSize(e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
          className="block size-full object-contain"
        />
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onZoom(item.url)}
      aria-label={`Xem ${label.toLowerCase()}`}
      style={style}
      className={`${TILE} cursor-zoom-in hover:opacity-95`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- domain storage động */}
      <img
        src={item.url}
        alt=""
        loading="lazy"
        onLoad={(e) => onSize(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
        className="block size-full object-cover"
      />
    </button>
  );
}
