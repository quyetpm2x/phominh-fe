'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { BRAND, BRAND_LOGO_LETTER } from '../lib/constants';
import { NAV_LINKS } from '../lib/routes';

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-border z-50 border-b bg-[rgba(250,248,245,0.92)] backdrop-blur-[10px] md:sticky md:top-0">
      {/* Điện thoại: logo + "Tải app" ở hàng trên, menu xuống hàng dưới (không bẻ chữ từng từ);
          header chỉ dính từ md trở lên để không chiếm chỗ màn hình nhỏ. */}
      <div className="mx-auto grid max-w-[1120px] grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 md:grid-cols-[auto_1fr_auto] md:gap-x-7 md:py-3.5">
        <Link href="/" className="flex items-center gap-2.5 justify-self-start font-sans">
          <span
            aria-hidden="true"
            className="from-primary flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br to-[#1A4794] text-base font-bold text-white"
          >
            {BRAND_LOGO_LETTER}
          </span>
          <span className="text-foreground text-[17px] font-bold tracking-[-0.01em]">{BRAND}</span>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="col-span-2 row-start-2 -mx-2.5 flex flex-wrap gap-1 md:col-span-1 md:col-start-2 md:row-start-1 md:mx-0"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className="hover:text-foreground flex items-center gap-1.5 whitespace-nowrap rounded-[9px] px-2.5 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-200 sm:px-3"
              >
                {active ? (
                  <span aria-hidden="true" className="bg-accent h-[5px] w-[5px] rounded-full" />
                ) : null}
                {link.label}
              </Link>
            );
          })}
        </nav>

        <a
          href="#tai-app"
          className="from-primary col-start-2 row-start-1 whitespace-nowrap rounded-[11px] bg-gradient-to-br to-[#1A4794] px-[18px] py-[11px] text-sm font-bold text-white no-underline transition-[transform,box-shadow] hover:shadow-[0_8px_18px_rgba(255,201,60,0.3)] motion-safe:hover:-translate-y-px md:col-start-3"
        >
          Tải app
        </a>
      </div>
    </header>
  );
}
