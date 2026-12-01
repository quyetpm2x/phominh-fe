import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { OpenInAppActions } from '../../../../components/OpenInAppActions';
import { PostPreviewCard } from '../../../../components/PostPreviewCard';
import { BRAND } from '../../../../lib/constants';
import { APP_POST_DEEP_LINK, getPublicPost } from '../../../../lib/publicPost';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const post = await getPublicPost(id);
  if (!post) return { title: 'Không tìm thấy bài viết', robots: { index: false } };

  const title = `${post.authorName} trên ${BRAND}`;
  const description = post.content.length > 160 ? `${post.content.slice(0, 159)}…` : post.content;
  const image = post.images[0];
  return {
    title,
    description,
    robots: { index: false },
    openGraph: {
      type: 'article',
      title,
      description,
      siteName: BRAND,
      locale: 'vi_VN',
      images: image
        ? [{ url: image.url, width: image.width ?? undefined, height: image.height ?? undefined }]
        : undefined,
    },
    twitter: { card: image ? 'summary_large_image' : 'summary', title, description },
  };
}

export default async function SharedPostPage({ params }: PageProps) {
  const { id } = await params;
  const post = await getPublicPost(id);
  if (!post) notFound();

  return (
    <main className="mx-auto max-w-[620px] px-4 pb-[90px] pt-12 sm:px-6">
      <div className="text-accent-text font-mono text-[11px] tracking-[0.06em]">
        BÀI VIẾT ĐƯỢC CHIA SẺ
      </div>
      <h1 className="mt-3 text-[28px] font-bold leading-[1.2] tracking-[-0.02em]">
        Chuyện quanh khu phố trên {BRAND}
      </h1>

      <div className="mt-6">
        <PostPreviewCard post={post} />
      </div>

      <OpenInAppActions
        deepLink={APP_POST_DEEP_LINK(post.id)}
        hint="Xem đầy đủ bình luận và trò chuyện với hàng xóm ngay trong app."
      />
    </main>
  );
}
