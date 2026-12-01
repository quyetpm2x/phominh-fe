import { SeedExtrasPreview } from './seed-extras-preview';

import { AppPostCard } from '@/components/app-post-card';
import type { StripMedia } from '@/components/post-media-strip';
import type { SeedExtrasForm } from '@/lib/seed-post-input';

/** Tên tác giả hệ thống mà backend gán cho mọi bài khởi động (SEED_AUTHOR_NAME trong seed-content.service). */
export const SEED_AUTHOR_NAME = 'Đội ngũ Phố Mình';

// Bản xem trước đúng như thẻ bài trên app. Chỉ dựng khi đã có nội dung / ảnh — vừa tránh thẻ rỗng, vừa không lệch giờ
// "Vừa xong" giữa lúc render trên server và trên trình duyệt.
export function SeedPostPreview({
  content,
  topic,
  media,
  extras,
}: {
  content: string;
  topic: string;
  /** Ảnh / video tại máy, theo đúng thứ tự sẽ đăng. */
  media: StripMedia[];
  extras: SeedExtrasForm;
}) {
  const empty = content.trim() === '' && media.length === 0;
  return (
    <aside aria-label="Xem trước trên app" className="lg:sticky lg:top-6">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-600">
        Xem trước trên app
      </h2>
      <div className="rounded-[28px] bg-stone-100 p-3">
        {empty ? (
          <p className="px-4 py-12 text-center text-sm text-stone-600">
            Nhập nội dung hoặc thêm ảnh / video — thẻ bài sẽ hiện ở đây đúng như cư dân nhìn thấy.
          </p>
        ) : (
          <AppPostCard
            authorName={SEED_AUTHOR_NAME}
            post={{
              content: content.trim(),
              topic,
              createdAt: new Date().toISOString(),
              images: media,
            }}
            extra={<SeedExtrasPreview extras={extras} />}
          />
        )}
      </div>
      <p className="mt-2 text-xs text-stone-600">
        Cư dân thấy bài như 1 tin bình thường của “{SEED_AUTHOR_NAME}”, không biết đây là bài khởi
        động.
      </p>
    </aside>
  );
}
