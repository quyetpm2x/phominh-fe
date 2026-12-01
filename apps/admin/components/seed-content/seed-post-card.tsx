import { SEED_AUTHOR_NAME } from './seed-post-preview';

import { AppPostCard } from '@/components/app-post-card';
import { Pill } from '@/components/pill';
import type { SeedPostItem } from '@/hooks/useSeedContent';
import { postTypeLabel } from '@/lib/post-extras-format';
import { formatLatLng, mapsUrl } from '@/lib/seed-location';
import { seedStatusPill } from '@/lib/seed-post-list';

const FULL_TIME: Intl.DateTimeFormatOptions = {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
};
const fmt = (n: number) => n.toLocaleString('vi-VN');

// 1 bài khởi động: thẻ bài y như trên app (cư dân thấy gì thì admin thấy nấy), cuối thẻ là phần chỉ admin thấy:
// ai đăng, đăng lúc nào, vị trí (toạ độ mở Google Maps), lượt xem / chia sẻ, trạng thái.
export function SeedPostCard({
  post,
  placeName,
  fresh,
  onOpen,
}: {
  post: SeedPostItem;
  placeName: string | null;
  /** Bài vừa đăng xong — viền nổi để admin thấy ngay. */
  fresh: boolean;
  onOpen: () => void;
}) {
  const type = postTypeLabel(post.postType);
  const status = seedStatusPill(post.status);
  return (
    <li
      className={`rounded-[28px] p-1.5 ${fresh ? 'ring-primary ring-2' : ''} ${status ? 'opacity-75' : ''}`}
    >
      <AppPostCard
        authorName={SEED_AUTHOR_NAME}
        post={post}
        stats={{ votes: post.voteCount, comments: post.commentCount, views: post.viewCount }}
        footer={
          <div className="space-y-1.5 text-xs text-stone-700">
            <div className="flex flex-wrap items-center gap-1.5">
              {status ? <Pill tone={status.tone}>{status.label}</Pill> : null}
              {type ? <Pill tone="neutral">{type}</Pill> : null}
              <span>
                Đăng bởi{' '}
                <b className="text-stone-900">{post.postedBy?.name ?? 'Không rõ (bài cũ)'}</b>
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-1.5">
              <span aria-hidden="true">📍</span>
              <b className="text-stone-900">{placeName ?? 'Chưa đặt tên'}</b>
              <a
                href={mapsUrl(post)}
                target="_blank"
                rel="noreferrer"
                className="text-primary tabular-nums hover:underline"
              >
                {formatLatLng(post)}
              </a>
            </div>
            <div className="tabular-nums text-stone-600">
              {new Date(post.createdAt).toLocaleString('vi-VN', FULL_TIME)} · {fmt(post.viewCount)}{' '}
              người xem · {fmt(post.shareCount)} chia sẻ
            </div>
            <button
              type="button"
              onClick={onOpen}
              className="text-primary pt-0.5 font-semibold hover:underline"
            >
              Xem chi tiết & kiểm duyệt →
            </button>
          </div>
        }
      />
    </li>
  );
}
