// Mã sticker khớp app (src/features/stickers/stickerId.ts); GIPHY dựng thẳng link ảnh từ id, không gọi API.
// Emoji động thử ảnh webp đóng gói sẵn (public/animated-emoji) trước, lỗi thì về ký tự.
export type StickerMediaView =
  | { kind: 'giphy'; src: string; alt: string }
  | { kind: 'emoji'; char: string; alt: string; animatedSrc: string | null };

const EMOJI_CODE = /^[0-9a-f]{4,6}(?:_[0-9a-f]{4,6})*$/;
const GIPHY_ID = /^[A-Za-z0-9]{1,64}$/;

function emojiView(code: string, animated: boolean): StickerMediaView {
  const char = String.fromCodePoint(...code.split('_').map((hex) => parseInt(hex, 16)));
  return {
    kind: 'emoji',
    char,
    alt: `Sticker ${char}`,
    animatedSrc: animated ? `/animated-emoji/${code}.webp` : null,
  };
}

function giphyView(id: string): StickerMediaView {
  return {
    kind: 'giphy',
    src: `https://media.giphy.com/media/${id}/200.webp`,
    alt: 'Sticker GIPHY',
  };
}

/** Mã sai định dạng thì null, nơi gọi hiện nhãn chữ dự phòng. */
export function stickerMediaView(id: string | null | undefined): StickerMediaView | null {
  if (!id) return null;
  if (id.startsWith('noto')) {
    const code = id.slice(4);
    return EMOJI_CODE.test(code) ? emojiView(code, true) : null;
  }
  const split = id.indexOf(':');
  if (split < 0) return GIPHY_ID.test(id) ? giphyView(id) : null;
  const kind = id.slice(0, split);
  const code = id.slice(split + 1);
  if ((kind === 'emoji' || kind === 'emoji-anim') && EMOJI_CODE.test(code))
    return emojiView(code, kind === 'emoji-anim');
  if (kind === 'giphy' && GIPHY_ID.test(code)) return giphyView(code);
  return null;
}
