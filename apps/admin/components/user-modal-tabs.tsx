'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { TabIndicator } from '@/components/tab-indicator';
import { TrustVotesPanel } from '@/components/trust-votes-panel';
import { UserPayoutsPanel } from '@/components/user-payouts-panel';
import { UserPostsPanel } from '@/components/user-posts-panel';
import { UserSessionsPanel } from '@/components/user-sessions-panel';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import type { UserModalTab } from '@/hooks/useAdminUserModal';
import { useEnterAnimation } from '@/hooks/useEnterAnimation';

type Tab = UserModalTab;

const TABS: { value: Tab; label: string; permission: string }[] = [
  { value: 'posts', label: 'Bài viết', permission: 'view_posts' },
  { value: 'votes', label: 'Phiếu tin tưởng', permission: 'manage_trust_votes' },
  { value: 'sessions', label: 'Phiên đăng nhập', permission: 'manage_user_sessions' },
  { value: 'payouts', label: 'Rút tiền', permission: 'manage_payouts' },
];

// Phần dưới modal hồ sơ: bài viết / phiếu tin tưởng / phiên đăng nhập / rút tiền (gộp từ màn C8 cũ). Tab chỉ hiện khi admin có
// quyền tương ứng; tab chưa mở thì chưa tải dữ liệu.
export function UserModalTabs({
  userId,
  initialTab = 'posts',
  onOpenPost,
}: {
  userId: string;
  initialTab?: UserModalTab;
  onOpenPost: (id: string) => void;
}) {
  const { can } = useAdminPermissions();
  const tabs = TABS.filter((tab) => can(tab.permission));
  const [tab, setTab] = React.useState<Tab>(initialTab);
  const active = tabs.find((item) => item.value === tab) ?? tabs[0];
  const panelRef = React.useRef<HTMLDivElement>(null);
  useEnterAnimation(panelRef, active?.value ?? '');
  if (!active) return null;
  return (
    <section className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label="Chi tiết người dùng"
        className="relative flex gap-1 border-b border-stone-200"
      >
        <TabIndicator />
        {tabs.map((item) => {
          const selected = item.value === active.value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(item.value)}
              className={cn(
                '-mb-px border-b-2 px-3 py-2.5 text-sm transition-colors',
                selected
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent text-stone-700 hover:text-stone-900',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" ref={panelRef}>
        {active.value === 'posts' ? (
          <UserPostsPanel userId={userId} onOpenPost={onOpenPost} />
        ) : null}
        {active.value === 'votes' ? <TrustVotesPanel userId={userId} /> : null}
        {active.value === 'sessions' ? <UserSessionsPanel userId={userId} /> : null}
        {active.value === 'payouts' ? <UserPayoutsPanel userId={userId} /> : null}
      </div>
    </section>
  );
}
