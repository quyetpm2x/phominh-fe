'use client';

import * as React from 'react';

import { stickerLabel } from '@/lib/sticker-label';
import { stickerMediaView } from '@/lib/sticker-media';

// Hiện sticker / GIF thật như trong app (ảnh GIPHY, emoji Noto động đóng gói sẵn, hoặc ký tự emoji cỡ lớn). Ảnh không
// tải được (GIPHY gỡ, emoji động chưa có bản webp) → về ký tự emoji / nhãn chữ để admin vẫn biết đó là gì.
export function StickerMedia({ id, size = 96 }: { id: string | null | undefined; size?: number }) {
  const view = stickerMediaView(id);
  const [failed, setFailed] = React.useState(false);
  if (!view) {
    const label = stickerLabel(id);
    return label ? <FallbackLabel>{label}</FallbackLabel> : null;
  }
  const src = view.kind === 'giphy' ? view.src : view.animatedSrc;
  if (src && !failed)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- ảnh GIPHY / emoji động, domain ngoài
      <img
        src={src}
        alt={view.alt}
        loading="lazy"
        onError={() => setFailed(true)}
        style={{ height: size, maxWidth: size * 2 }}
        className="block w-auto rounded-lg object-contain"
      />
    );
  if (view.kind === 'emoji')
    return (
      <span role="img" aria-label={view.alt} style={{ fontSize: size * 0.75, lineHeight: 1 }}>
        {view.char}
      </span>
    );
  return <FallbackLabel>{stickerLabel(id) ?? 'Sticker'} (không tải được ảnh)</FallbackLabel>;
}

function FallbackLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-md bg-stone-200 px-2 py-1 text-xs text-stone-700">
      {children}
    </span>
  );
}
