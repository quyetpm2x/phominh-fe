// Nhãn chữ cho sticker của bình luận/tin nhắn. DB chỉ lưu id (xem backend common/utils/sticker.util.ts):
// `emoji:<mã>` / `emoji-anim:<mã>` (mã = codepoint hex nối bằng `_`) hoặc `giphy:<id>`.
// Admin chỉ cần biết "đây là sticker gì" để xử lý report — không tải ảnh GIPHY về web admin.
export function stickerLabel(sticker: string | null | undefined): string | null {
  if (!sticker) return null;
  const emoji = /^emoji(?:-anim)?:([0-9a-f]{4,6}(?:_[0-9a-f]{4,6})*)$/.exec(sticker);
  if (emoji?.[1]) {
    const chars = String.fromCodePoint(...emoji[1].split('_').map((hex) => parseInt(hex, 16)));
    return `Sticker ${chars}`;
  }
  if (sticker.startsWith('giphy:')) return `Sticker GIPHY (${sticker.slice(6)})`;
  return 'Sticker';
}
