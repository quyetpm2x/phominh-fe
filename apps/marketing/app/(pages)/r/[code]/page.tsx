import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { BRAND } from '../../../../lib/constants';

interface PageProps {
  params: Promise<{ code: string }>;
}

/** Mã giới thiệu: 8 ký tự hex (khớp app: referral.ts isReferralCodeFormat). */
const CODE_FORMAT = /^[0-9A-F]{8}$/;

// Link mời https://phominh.vn/r/:mã. Máy đã cài app thì hệ điều hành mở thẳng app (Universal Links / App Links, mã tự điền ở
// bước đăng ký); trang này dành cho máy chưa cài app: hiện mã để gõ tay lúc đăng ký + nút mở app / tìm hiểu.
export const metadata: Metadata = {
  title: `Lời mời tham gia ${BRAND}`,
  description: `Hàng xóm mời bạn tham gia ${BRAND} — mạng tin tức khu phố của bạn.`,
  robots: { index: false },
};

export default async function InvitePage({ params }: PageProps) {
  const code = (await params).code.toUpperCase();
  if (!CODE_FORMAT.test(code)) notFound();

  return (
    <main className="mx-auto max-w-[620px] px-4 pb-[90px] pt-12 sm:px-6">
      <div className="text-accent-text font-mono text-[11px] tracking-[0.06em]">LỜI MỜI</div>
      <h1 className="mt-3 text-[26px] font-bold leading-[1.25] tracking-[-0.01em]">
        Hàng xóm mời bạn tham gia {BRAND}
      </h1>
      <p className="mt-2 text-[15px] leading-[1.6] text-gray-800">
        Cài app rồi đăng ký bằng số điện thoại. Ở bước điền thông tin, nhập mã giới thiệu dưới đây.
      </p>

      <div className="border-border mt-6 rounded-2xl border bg-white p-5 text-center">
        <div className="text-[13px] font-semibold text-gray-800">Mã giới thiệu</div>
        <div className="text-primary mt-1 font-mono text-[32px] font-bold tracking-[0.12em]">
          {code}
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <a
          href={`phominh://r/${code}`}
          className="bg-primary rounded-2xl px-6 py-3.5 text-center text-base font-bold text-white no-underline"
        >
          Mở trong app {BRAND}
        </a>
        <Link
          href="/"
          className="border-border rounded-2xl border bg-white px-6 py-3.5 text-center text-base font-semibold text-gray-900 no-underline"
        >
          Chưa có app? Tìm hiểu {BRAND}
        </Link>
      </div>
      <p className="mt-3 text-[13px] leading-[1.6] text-gray-800">
        Đã cài app? Mở lại link này trên điện thoại — mã sẽ được điền sẵn khi bạn đăng ký.
      </p>
    </main>
  );
}
