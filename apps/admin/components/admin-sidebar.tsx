'use client';

import { cn } from '@pho-minh/ui';
import { usePathname } from 'next/navigation';
import * as React from 'react';

import { SidebarSections } from './sidebar-nav';

import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { useWorkQueues } from '@/hooks/useWorkQueues';
import { sectionOf, visibleSections } from '@/lib/nav-sections';
import type { ScreenId } from '@/lib/types';

const FULL_ACCESS = { can: () => true, isOwner: true };

/** Bằng chiều cao topbar để 2 đường kẻ dưới thẳng hàng. */
export const HEADER_HEIGHT = 'h-[4.5rem]';

export function AdminSidebar({
  activeScreen,
  open,
  onClose,
  desktopHidden,
  onHide,
}: {
  activeScreen: ScreenId | undefined;
  open: boolean;
  onClose: () => void;
  /** Màn rộng: người dùng đã ẩn cả thanh. */
  desktopHidden: boolean;
  onHide: () => void;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      {/* Lớp tối sau ngăn trượt: chỉ bắt bấm khi đang mở. */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-30 bg-black/40 transition-opacity duration-300 motion-reduce:transition-none md:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      {/* Ẩn = co bề ngang 16rem về 0, nội dung giữ nguyên bề ngang nên không bị bóp chữ.
          Khi khuất thì `invisible` để không tab vào được. */}
      <aside
        id="admin-sidebar"
        aria-label="Điều hướng chính"
        className={cn(
          'admin-sidebar flex w-64 flex-none flex-col overflow-hidden text-white',
          'fixed inset-y-0 left-0 z-40 md:static md:z-auto md:translate-x-0',
          'transition-[transform,width,visibility] duration-300 ease-out motion-reduce:transition-none',
          open ? 'translate-x-0' : '-translate-x-full max-md:invisible',
          desktopHidden ? 'md:invisible md:w-0' : 'md:visible md:w-64',
        )}
      >
        <div className="flex h-full w-64 flex-none flex-col">
          <SidebarBrand onClose={onClose} />
          <SidebarNav activeScreen={activeScreen} onHide={onHide} />
        </div>
      </aside>
    </>
  );
}

function SidebarNav({
  activeScreen,
  onHide,
}: {
  activeScreen: ScreenId | undefined;
  onHide: () => void;
}) {
  const pathname = usePathname();
  const { data: queues, reload } = useWorkQueues();
  // Hook đã tự tải lần đầu, chỉ tải lại khi đường dẫn thực sự đổi để tránh gọi 2 lần.
  const lastPath = React.useRef(pathname);
  React.useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    void reload();
  }, [pathname, reload]);
  const { access } = useAdminPermissions();
  // Chưa có quyền: dựng thanh xương theo menu đầy đủ.
  const groups = visibleSections(access ?? FULL_ACCESS);
  const active = sectionOf(groups, activeScreen);
  const pendingOf = (screens: readonly ScreenId[]) =>
    screens.reduce((sum, id) => sum + (queues?.find((queue) => queue.id === id)?.count ?? 0), 0);

  return (
    <SidebarSections
      groups={groups}
      activeScreen={activeScreen}
      activeSectionId={active?.id}
      pendingOf={pendingOf}
      onHideSidebar={onHide}
      loading={!access}
    />
  );
}

function SidebarBrand({ onClose }: { onClose: () => void }) {
  return (
    <>
      {/* Cao bằng topbar (HEADER_HEIGHT) để đường kẻ dưới 2 bên thẳng hàng. */}
      <div
        className={cn(
          HEADER_HEIGHT,
          'flex flex-none items-center gap-2.5 border-b border-white/10 px-5',
        )}
      >
        <div
          aria-hidden="true"
          className="bg-admin-wine-raspberry flex h-9 w-9 flex-none items-center justify-center rounded-lg text-sm font-bold"
        >
          P
        </div>
        <div className="flex-1 text-base font-semibold leading-tight">Phố Mình</div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2 py-1 text-xs font-medium text-white/80 hover:bg-white/10 md:hidden"
        >
          Đóng menu
        </button>
      </div>
    </>
  );
}
