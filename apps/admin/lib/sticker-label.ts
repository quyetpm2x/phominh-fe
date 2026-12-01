// DB chỉ lưu id sticker: `emoji:<mã>`, `emoji-anim:<mã>` (codepoint hex nối bằng `_`) hoặc `giphy:<id>`.
// Admin chỉ cần nhãn chữ để xử lý report, không tải ảnh GIPHY.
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
