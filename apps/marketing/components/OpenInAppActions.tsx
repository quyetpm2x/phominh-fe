import Link from 'next/link';

import { BRAND } from '../lib/constants';

export function OpenInAppActions({ deepLink, hint }: { deepLink: string; hint: string }) {
  return (
    <>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <a
          href={deepLink}
          className="from-primary to-primary-dark rounded-2xl bg-gradient-to-br px-6 py-3.5 text-center text-base font-bold text-white no-underline shadow-[0_10px_24px_rgba(45,108,223,.25)]"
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
      <p className="mt-3 text-[13px] leading-[1.6] text-gray-800">{hint}</p>
    </>
  );
}
