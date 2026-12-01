'use client';

import { cn } from '@pho-minh/ui';
import Link from 'next/link';

import { SidebarFooter } from './sidebar-footer';

import { useCollapsedSections } from '@/hooks/useCollapsedSections';
import type { Section, SectionTab } from '@/lib/nav-sections';
import type { ScreenId } from '@/lib/types';

// Menu gọn 2 tầng (không vẽ cây, không nhãn nhóm — tiết kiệm chỗ). Các nhóm (Vận hành, Phân tích & tài chính, Hệ thống)
// chỉ còn là 1 vạch mảnh ngăn cách; tên nhóm vẫn đọc được qua trình đọc màn hình (aria-label của danh sách).
//  · MỤC (Người dùng, Thống kê…): 1 dòng thấp. Nhiều trang con thì bấm để đóng / mở (mũi tên), mặc định mở hết, nút ở chân
//    sidebar đóng / mở tất cả (nhớ trong trình duyệt); 1 trang thì là link thẳng. Mục chứa trang đang mở: chữ trắng đậm.
//  · TRANG CON: chữ nhỏ hơn, thụt vào bằng lề trong dòng. Trang đang mở là viên trắng chữ rượu vang TRẢI HẾT bề ngang
//    (chữ không bị bóp xuống dòng). Số việc chờ ở từng trang con; mục đang đóng thì cộng dồn lên mục.

type Pending = (screens: readonly ScreenId[]) => number;

export function SidebarSections(props: {
  groups: { label: string; sections: Section[] }[];
  activeScreen: ScreenId | undefined;
  activeSectionId: string | undefined;
  pendingOf: Pending;
  onHideSidebar: () => void;
  /** Chưa tải xong quyền: chưa biết admin được thấy mục nào → thanh xương theo nhịp dòng menu thay vì hiện thiếu rồi bật thêm. */
  loading?: boolean;
}) {
  const ids = props.groups.flatMap((g) =>
    g.sections.filter((s) => s.tabs.length > 1).map((s) => s.id),
  );
  const { collapsed, toggle, toggleAll, anyCollapsed } = useCollapsedSections(
    ids,
    props.activeSectionId,
  );

  return (
    <>
      <nav className="flex-1 overflow-y-auto overscroll-contain px-2 pb-4 pt-2">
        {props.loading ? <NavSkeleton groups={props.groups} collapsed={collapsed} /> : null}
        {(props.loading ? [] : props.groups).map((group, index) => (
          <div key={group.label} className={cn(index > 0 && 'mt-2 border-t border-white/10 pt-2')}>
            <ul aria-label={group.label} className="flex flex-col gap-px">
              {group.sections.map((section) => (
                <ParentItem
                  key={section.id}
                  section={section}
                  expanded={!collapsed.has(section.id)}
                  current={section.id === props.activeSectionId}
                  activeScreen={props.activeScreen}
                  pendingOf={props.pendingOf}
                  onToggle={() => toggle(section.id)}
                />
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <SidebarFooter expand={anyCollapsed} onToggleAll={toggleAll} onHide={props.onHideSidebar} />
    </>
  );
}

const ACTIVE = 'admin-nav-active text-admin-wine bg-white font-semibold';

/** Thanh xương mờ trên nền sidebar tối: 1 dòng / mục (h-8) + 1 dòng / trang con (h-7) của mục đang mở, cùng vạch ngăn nhóm. */
function NavSkeleton(props: {
  groups: { label: string; sections: Section[] }[];
  collapsed: Set<string>;
}) {
  return (
    <div role="status" aria-label="Đang tải menu" className="motion-safe:animate-pulse">
      {props.groups.map((group, index) => (
        <div key={group.label} className={cn(index > 0 && 'mt-2 border-t border-white/10 pt-2')}>
          {group.sections.map((section, row) => (
            <div key={section.id} aria-hidden="true">
              <div className="flex h-8 items-center px-2.5">
                <span className={cn('h-3.5 rounded bg-white/15', row % 2 ? 'w-24' : 'w-32')} />
              </div>
              {section.tabs.length > 1 && !props.collapsed.has(section.id) ? (
                <div className="pb-1">
                  {section.tabs.map((tab, child) => (
                    <div key={tab.label} className="flex h-7 items-center pl-6 pr-2.5">
                      <span
                        className={cn('h-3 rounded bg-white/10', child % 2 ? 'w-20' : 'w-28')}
                      />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

const parentRow = (current: boolean) =>
  cn(
    'flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm',
    current ? 'font-semibold text-white' : 'text-white/85 hover:bg-white/10 hover:text-white',
  );

function ParentItem(props: {
  section: Section;
  expanded: boolean;
  current: boolean;
  activeScreen: ScreenId | undefined;
  pendingOf: Pending;
  onToggle: () => void;
}) {
  const { section } = props;
  if (section.tabs.length === 1) {
    return (
      <li>
        <Link
          href={section.href}
          aria-current={props.current ? 'page' : undefined}
          className={cn(parentRow(props.current), props.current && ACTIVE)}
        >
          <span className="flex-1 truncate">{section.name}</span>
          <PendingBadge count={props.pendingOf(section.screens)} />
        </Link>
      </li>
    );
  }
  const childrenId = `nav-${section.id}`;
  return (
    <li>
      <button
        type="button"
        aria-expanded={props.expanded}
        aria-controls={childrenId}
        onClick={props.onToggle}
        className={parentRow(props.current)}
      >
        <span className="flex-1 truncate">{section.name}</span>
        {props.expanded ? null : <PendingBadge count={props.pendingOf(section.screens)} />}
        <Chevron open={props.expanded} />
      </button>
      <ChildList
        id={childrenId}
        tabs={section.tabs}
        expanded={props.expanded}
        activeScreen={props.activeScreen}
        pendingOf={props.pendingOf}
      />
    </li>
  );
}

/** Trang con của 1 mục: mở / thu gọn có hiệu ứng (khung lưới co chiều cao 1fr ↔ 0fr); lúc đóng `inert` để không tab
 *  vào link đang ẩn. */
function ChildList(props: {
  id: string;
  tabs: SectionTab[];
  expanded: boolean;
  activeScreen: ScreenId | undefined;
  pendingOf: Pending;
}) {
  return (
    <div
      id={props.id}
      inert={!props.expanded}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none',
        props.expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
      )}
    >
      <ul className="flex min-h-0 flex-col gap-px overflow-hidden">
        {props.tabs.map((tab) => (
          <ChildItem
            key={tab.label}
            tab={tab}
            active={!!props.activeScreen && tab.screens.includes(props.activeScreen)}
            pending={props.pendingOf(tab.screens)}
          />
        ))}
        <li aria-hidden="true" className="h-1" />
      </ul>
    </div>
  );
}

function ChildItem(props: { tab: SectionTab; active: boolean; pending: number }) {
  return (
    <li>
      <Link
        href={props.tab.href}
        aria-current={props.active ? 'page' : undefined}
        className={cn(
          'flex items-center gap-2 rounded-md py-1 pl-6 pr-2.5 text-[13px]',
          props.active ? ACTIVE : 'text-white/65 hover:bg-white/10 hover:text-white',
        )}
      >
        <span className="flex-1 truncate">{props.tab.label}</span>
        <PendingBadge count={props.pending} />
      </Link>
    </li>
  );
}

function PendingBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="bg-admin-red flex-none rounded-full px-1.5 font-mono text-[11px] font-semibold tabular-nums leading-5 text-white">
      {count}
      <span className="sr-only"> việc đang chờ</span>
    </span>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn('size-3.5 flex-none text-white/60 transition-transform', open && 'rotate-90')}
    >
      <path
        d="M6 3.5 10.5 8 6 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
