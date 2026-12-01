import { StickerMedia } from '@/components/sticker-media';
import { LIKE_ICON_LABELS } from '@/lib/like-icons';

const ICON = { width: 20, height: 20, viewBox: '0 0 24 24', 'aria-hidden': true } as const;

// Hàng số liệu dưới bài như trên app: nút thích (đúng icon / GIF tác giả đã chọn) + số lượt, bình luận, chia sẻ, bên phải
// là lượt xem. Ở admin chỉ để nhìn — không bấm được.
export function AppPostStats({
  likeIcon,
  likeGifId,
  votes,
  comments,
  views,
}: {
  likeIcon?: string;
  likeGifId?: string | null;
  votes: number;
  comments: number;
  views?: number;
}) {
  // Nhãn dạng "❤️ Trái tim" → lấy riêng ký tự icon.
  const likeChar = (LIKE_ICON_LABELS[likeIcon ?? 'heart'] ?? '❤️').split(' ')[0];
  return (
    <div className="flex items-center gap-5 text-[15px]">
      <span className="flex items-center gap-1.5 font-medium text-[#E11D48]">
        {likeGifId ? (
          <StickerMedia id={likeGifId} size={24} />
        ) : (
          <span aria-hidden="true" className="text-lg leading-none">
            {likeChar}
          </span>
        )}
        <span className="sr-only">Lượt thích:</span>
        {votes}
      </span>
      <span className="text-foreground flex items-center gap-1.5">
        <svg {...ICON} fill="#2F80ED">
          <path d="M12 3C6.9 3 3 6.5 3 10.9c0 2.4 1.2 4.500 3.100 5.900L5.500 21l4.300-2.400c.7.100 1.400.200 2.200.200 5.100 0 9-3.500 9-7.900S17.100 3 12 3Zm-4 9.200a1.300 1.300 0 1 1 0-2.600 1.300 1.300 0 0 1 0 2.600Zm4 0a1.300 1.300 0 1 1 0-2.600 1.300 1.300 0 0 1 0 2.600Zm4 0a1.300 1.300 0 1 1 0-2.600 1.300 1.300 0 0 1 0 2.600Z" />
        </svg>
        <span className="sr-only">Bình luận:</span>
        {comments}
      </span>
      <svg {...ICON} fill="#2F80ED">
        <path d="M21.400 3.100 2.900 10.400c-.800.300-.800 1.400 0 1.700l7 2.600 2.600 7c.300.800 1.400.800 1.700 0l7.300-18.500c.200-.600-.400-1.200-1.100-1Z" />
      </svg>
      {views === undefined ? null : (
        <span className="ml-auto text-stone-600">{views} lượt xem</span>
      )}
    </div>
  );
}
