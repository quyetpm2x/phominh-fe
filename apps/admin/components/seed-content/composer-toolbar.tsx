import { cn } from '@pho-minh/ui';

import { MediaFileInput } from './media-picker';

import type { useSeedMedia } from '@/hooks/useSeedMedia';
import type { PostType } from '@/lib/post-extras-format';
import { SEED_MAX_MEDIA } from '@/lib/seed-media';

const TOOL =
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors';
const IDLE = 'text-stone-700 hover:bg-stone-100';
const ON = 'bg-primary-soft-100 text-primary';

// "Thêm vào bài" như thanh công cụ màn soạn bài của app: Ảnh/Video / Khảo sát / Sự kiện. Khảo sát và Sự kiện là công tắc —
// bấm lần nữa để quay về bài thường.
export function ComposerToolbar({
  media,
  postType,
  onPostType,
}: {
  media: ReturnType<typeof useSeedMedia>;
  postType: PostType;
  onPostType: (type: PostType) => void;
}) {
  const count = media.items.length;
  const toggle = (type: PostType) => onPostType(postType === type ? 'life' : type);
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-xl border border-stone-200 px-2 py-1.5">
      <span className="mr-1 px-1 text-xs font-semibold text-stone-600">Thêm vào bài</span>
      <label
        className={cn(
          TOOL,
          count ? ON : IDLE,
          count >= SEED_MAX_MEDIA ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        )}
      >
        <span aria-hidden="true">🖼️</span>
        Ảnh/Video{count ? ` ${count}/${SEED_MAX_MEDIA}` : ''}
        <MediaFileInput media={media} />
      </label>
      <button
        type="button"
        aria-pressed={postType === 'poll'}
        onClick={() => toggle('poll')}
        className={cn(TOOL, postType === 'poll' ? ON : IDLE)}
      >
        <span aria-hidden="true">📊</span>Khảo sát
      </button>
      <button
        type="button"
        aria-pressed={postType === 'event'}
        onClick={() => toggle('event')}
        className={cn(TOOL, postType === 'event' ? ON : IDLE)}
      >
        <span aria-hidden="true">📅</span>Sự kiện
      </button>
    </div>
  );
}
