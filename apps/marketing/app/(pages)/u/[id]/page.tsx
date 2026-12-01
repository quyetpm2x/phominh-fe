import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { OpenInAppActions } from '../../../../components/OpenInAppActions';
import { BRAND } from '../../../../lib/constants';
import { APP_PROFILE_DEEP_LINK, getPublicProfile } from '../../../../lib/publicProfile';

interface PageProps {
  params: Promise<{ id: string }>;
}

// Không cho lập chỉ mục vì trang hiện tên thật cư dân.
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const profile = await getPublicProfile(id);
  if (!profile) return { title: 'Không tìm thấy cư dân', robots: { index: false } };

  const title = `${profile.name} trên ${BRAND}`;
  const description = `${profile.trustBadgeLabel} · ${profile.trusters.toLocaleString('vi-VN')} người tin tưởng`;
  return {
    title,
    description,
    robots: { index: false },
    openGraph: {
      type: 'profile',
      title,
      description,
      siteName: BRAND,
      locale: 'vi_VN',
      images: profile.avatarUrl ? [{ url: profile.avatarUrl }] : undefined,
    },
    twitter: { card: 'summary', title, description },
  };
}

export default async function SharedProfilePage({ params }: PageProps) {
  const { id } = await params;
  const profile = await getPublicProfile(id);
  if (!profile) notFound();

  return (
    <main className="mx-auto max-w-[620px] px-4 pb-[90px] pt-12 sm:px-6">
      <div className="text-accent-text font-mono text-[11px] tracking-[0.06em]">
        HỒ SƠ ĐƯỢC CHIA SẺ
      </div>

      <div className="border-border mt-5 flex items-center gap-4 rounded-2xl border bg-white p-5">
        {profile.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- ảnh từ kho người dùng, không qua tối ưu ảnh Next
          <img
            src={profile.avatarUrl}
            alt=""
            className="h-16 w-16 flex-none rounded-full object-cover outline outline-1 -outline-offset-1 outline-black/10"
          />
        ) : (
          <div
            aria-hidden="true"
            className="bg-primary flex h-16 w-16 flex-none items-center justify-center rounded-full text-2xl font-bold text-white"
          >
            {profile.name.charAt(0)}
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-[22px] font-bold leading-[1.25] tracking-[-0.01em]">
            {profile.name}
          </h1>
          <p className="mt-0.5 text-[14px] text-gray-800">{profile.trustBadgeLabel}</p>
          <p className="mt-1 text-[14px] text-gray-800">
            <strong>{profile.trusters.toLocaleString('vi-VN')}</strong> người tin tưởng ·{' '}
            <strong>{profile.postCount.toLocaleString('vi-VN')}</strong> tin đã đăng
          </p>
        </div>
      </div>

      <OpenInAppActions
        deepLink={APP_PROFILE_DEEP_LINK(profile.id)}
        hint="Xem tin đã đăng và nhắn tin cho hàng xóm ngay trong app."
      />
    </main>
  );
}
