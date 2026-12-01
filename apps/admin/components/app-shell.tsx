'use client';

import { cn } from '@pho-minh/ui';
import { usePathname, useSearchParams } from 'next/navigation';
import * as React from 'react';

import { AdminMenu } from '@/components/admin-menu';
import { AdminSidebar, HEADER_HEIGHT } from '@/components/admin-sidebar';
import { AdminUserModalProvider } from '@/components/admin-user-modal-provider';
import { PanelIcon } from '@/components/panel-icon';
import { SectionTabs } from '@/components/section-tabs';
import { useEnterAnimation } from '@/hooks/useEnterAnimation';
import { useSidebarHidden } from '@/hooks/useSidebarHidden';
import { screenIdForPath } from '@/lib/nav';
import { screenDesc, screenName } from '@/lib/screens';
import type { ScreenId } from '@/lib/types';

const APP_TITLE = 'Phố Mình Admin';

// Sidebar + topbar dùng chung cho mọi trang trong (dashboard) — ported từ khung sườn
// (sidebar nav + topbar) trong Admin.dc.html. Không còn lọc menu theo "vai trò demo" — phân quyền
// thật nằm ở backend (AdminPermissionGuard), FE hiện đầy đủ menu và để backend từ chối thao tác
// không đủ quyền.
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Đọc ?tab= (thống kê G1–G8 chung 1 trang) cần Suspense; trong lúc chờ thì dựng khung theo pathname.
  return (
    <AdminUserModalProvider>
      <a
        href="#admin-main"
        className="focus:text-primary sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Bỏ qua tới nội dung chính
      </a>
      <React.Suspense
        fallback={<ShellFrame screen={screenIdForPath(pathname)}>{children}</ShellFrame>}
      >
        <ShellWithQuery>{children}</ShellWithQuery>
      </React.Suspense>
    </AdminUserModalProvider>
  );
}

function ShellWithQuery({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const screen = screenIdForPath(query ? `${pathname}?${query}` : pathname);
  return <ShellFrame screen={screen}>{children}</ShellFrame>;
}

function ShellFrame({
  screen,
  children,
}: {
  screen: ScreenId | undefined;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [navOpen, setNavOpen] = React.useState(false);
  const sidebar = useSidebarHidden();
  const mainRef = React.useRef<HTMLElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const closeNav = React.useCallback(() => setNavOpen(false), []);

  // Mỗi màn có tiêu đề tab riêng (WCAG 2.4.2); đổi trang thì đóng menu trượt trên màn hẹp.
  React.useEffect(() => {
    document.title = screen ? `${screenName(screen)} · ${APP_TITLE}` : APP_TITLE;
    setNavOpen(false);
  }, [pathname, screen]);

  // Sang màn khác: cuộn về đầu. Sang TRANG khác: nội dung hiện dần (tab thống kê G1–G8 tự làm hiệu ứng riêng ở phần dưới
  // thanh tab để thanh tab đứng yên). Đổi bộ lọc (?status=…) không tính.
  React.useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname, screen]);
  useEnterAnimation(contentRef, pathname);

  return (
    <div className="text-foreground flex h-dvh overflow-clip">
      <AdminSidebar
        activeScreen={screen}
        open={navOpen}
        onClose={closeNav}
        desktopHidden={sidebar.hidden}
        onHide={sidebar.hide}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-clip">
        <Topbar
          activeScreen={screen}
          navOpen={navOpen}
          onOpenNav={() => setNavOpen(true)}
          sidebarHidden={sidebar.hidden}
          onShowSidebar={sidebar.show}
        />
        <main
          ref={mainRef}
          id="admin-main"
          tabIndex={-1}
          className="flex-1 overflow-y-auto px-4 py-5 pb-10 focus:outline-none md:px-6"
        >
          <SectionTabs screen={screen} />
          <div ref={contentRef}>{children}</div>
        </main>
      </div>
    </div>
  );
}

function Topbar({
  activeScreen,
  navOpen,
  onOpenNav,
  sidebarHidden,
  onShowSidebar,
}: {
  activeScreen: ScreenId | undefined;
  navOpen: boolean;
  onOpenNav: () => void;
  sidebarHidden: boolean;
  onShowSidebar: () => void;
}) {
  return (
    <header
      className={cn(
        HEADER_HEIGHT,
        'admin-topbar flex flex-none items-center gap-3 bg-white/80 px-4 backdrop-blur-xl md:gap-4 md:px-6',
      )}
    >
      <button
        type="button"
        onClick={onOpenNav}
        aria-expanded={navOpen}
        aria-controls="admin-sidebar"
        className="border-input flex-none rounded-md border bg-white px-2.5 py-1.5 text-xs font-semibold md:hidden"
      >
        Menu
      </button>
      {sidebarHidden ? (
        <button
          type="button"
          onClick={onShowSidebar}
          aria-controls="admin-sidebar"
          aria-label="Hiện thanh menu"
          title="Hiện thanh menu"
          className="border-input hidden flex-none items-center gap-1.5 rounded-lg border bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:text-stone-900 md:flex"
        >
          <PanelIcon direction="open" />
          Menu
        </button>
      ) : null}
      <div className="min-w-0 flex-1">
        {activeScreen && (
          <>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-xs text-stone-600">{activeScreen}</span>
              <h1 className="text-foreground text-base font-semibold tracking-tight">
                {screenName(activeScreen)}
              </h1>
            </div>
            <p className="mt-0.5 truncate text-xs text-stone-600">{screenDesc(activeScreen)}</p>
          </>
        )}
      </div>

      <AdminMenu />
    </header>
  );
}
