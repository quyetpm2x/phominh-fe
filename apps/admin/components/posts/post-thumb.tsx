import type { AdminPostListItem } from '@/hooks/useAdminPosts';

// Ảnh bìa nhỏ đầu dòng: ảnh / khung đầu video của mục đầu tiên, góc ghi "+N" khi có nhiều ảnh, nút ▶ khi là video.
// Bài chỉ có chữ: ô trống nhạt để cột nội dung các dòng vẫn thẳng hàng.
export function PostThumb({ post: p }: { post: AdminPostListItem }) {
  if (!p.coverUrl && p.imageCount === 0) {
    return <span aria-hidden="true" className="size-12 flex-none rounded-lg bg-stone-100/70" />;
  }
  return (
    <span className="relative size-12 flex-none overflow-hidden rounded-lg bg-stone-200">
      {p.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh R2 động, không qua next/image
        <img
          src={p.coverUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      ) : null}
      {p.coverKind === 'video' ? (
        <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-xs text-white">
          ▶
        </span>
      ) : null}
      {p.imageCount > 1 ? (
        <span className="absolute bottom-0.5 right-0.5 rounded bg-black/60 px-1 text-[0.65rem] font-semibold leading-4 text-white">
          +{p.imageCount - 1}
        </span>
      ) : null}
    </span>
  );
}
