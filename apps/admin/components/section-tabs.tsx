'use client';

import { cn } from '@pho-minh/ui';
import Link from 'next/link';

import { SkeletonBlock } from '@/components/admin-loading';
import { TabIndicator } from '@/components/tab-indicator';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { useWorkQueues } from '@/hooks/useWorkQueues';
import { sectionOf, showsSectionTabs, visibleSections } from '@/lib/nav-sections';
import type { ScreenId } from '@/lib/types';

// Tab các màn cùng nhóm (sidebar chỉ còn 1 mục / nhóm). Nhóm chỉ có 1 màn admin được xem thì không hiện. Dạng "segmented":
// rãnh xám nhạt, tab đang mở là nền trắng nổi lên và TRƯỢT sang tab mới; tab nào còn việc chờ thì kèm số (cùng nguồn với
// số báo trên sidebar) để biết nên mở tab nào trước.
export function SectionTabs({ screen }: { screen: ScreenId | undefined }) {
  const { access } = useAdminPermissions();
  const { data: queues } = useWorkQueues();
  if (!access) return <TabsSkeleton screen={screen} />;
  const section = sectionOf(visibleSections(access), screen);
  if (!showsSectionTabs(section)) return null;
  const pendingOf = (screens: readonly ScreenId[]) =>
    screens.reduce((sum, id) => sum + (queues?.find((queue) => queue.id === id)?.count ?? 0), 0);
  return (
    <nav aria-label={section.name} className="-mt-1 mb-6 max-w-full overflow-x-auto">
      <ul className="relative inline-flex gap-1 rounded-xl bg-stone-100/90 p-1 ring-1 ring-inset ring-stone-200/80">
        <TabIndicator variant="pill" />
        {section.tabs.map((tab) => {
          const active = !!screen && tab.screens.includes(screen);
          const pending = pendingOf(tab.screens);
          return (
            <li key={tab.label}>
              <Link
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm transition-colors',
                  active
                    ? 'text-primary bg-white font-semibold shadow-sm'
                    : 'text-stone-600 hover:bg-white/60 hover:text-stone-900',
                )}
              >
                {tab.label}
                {pending > 0 ? (
                  <span
                    className={cn(
                      'min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold tabular-nums leading-5',
                      active ? 'bg-primary-soft-100 text-primary' : 'bg-stone-200 text-stone-700',
                    )}
                  >
                    <span className="sr-only">, còn </span>
                    {pending}
                    <span className="sr-only"> việc chờ</span>
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const FULL_ACCESS = { can: () => true, isOwner: true };

/** Đang tải quyền: giữ chỗ hàng tab (theo nhóm đầy đủ) để nội dung bên dưới không bị đẩy xuống khi tab hiện ra. */
function TabsSkeleton({ screen }: { screen: ScreenId | undefined }) {
  const section = sectionOf(visibleSections(FULL_ACCESS), screen);
  if (!showsSectionTabs(section)) return null;
  return (
    <div
      role="status"
      aria-label="Đang tải các tab"
      className="-mt-1 mb-6 max-w-full overflow-x-auto"
    >
      <div className="inline-flex gap-1 rounded-xl bg-stone-100/90 p-1 ring-1 ring-inset ring-stone-200/80">
        {section.tabs.map((tab) => (
          <SkeletonBlock key={tab.label} label="" className="h-8 w-24 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
