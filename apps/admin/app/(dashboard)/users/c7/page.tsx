'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { ContentLookup } from '@/components/lookup/content-lookup';
import { UserLookup } from '@/components/lookup/user-lookup';
import { TabIndicator } from '@/components/tab-indicator';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';

type Tab = 'post' | 'comment' | 'user';

const TABS: { value: Tab; label: string; hint: string; permission: string }[] = [
  {
    value: 'post',
    label: 'Bài đăng',
    hint: 'Tìm người viết thật của 1 bài đăng — kể cả bài đăng ẩn danh.',
    permission: 'reveal_anonymous_identity',
  },
  {
    value: 'comment',
    label: 'Bình luận',
    hint: 'Tìm người viết thật của 1 bình luận — kể cả bình luận ẩn danh.',
    permission: 'reveal_anonymous_identity',
  },
  {
    value: 'user',
    label: 'Người dùng',
    hint: 'Tìm theo SĐT, tên hoặc mã tài khoản rồi mở hồ sơ.',
    permission: 'view_users',
  },
];

// Tra cứu (C7): người viết thật của bài / bình luận theo mã (bắt buộc lý do, lưu log F3), hoặc tìm người dùng để mở hồ
// sơ. Tab chỉ hiện khi admin có quyền tương ứng.
export default function LookupPage() {
  const { can } = useAdminPermissions();
  const tabs = TABS.filter((tab) => can(tab.permission));
  const [tab, setTab] = React.useState<Tab>('post');
  const active = tabs.find((item) => item.value === tab) ?? tabs[0];
  if (!active) return null;
  const header = (
    <div className="flex flex-col gap-2">
      <div
        role="tablist"
        aria-label="Tra cứu theo"
        className="relative grid gap-1 rounded-xl bg-stone-100 p-1"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
      >
        <TabIndicator variant="pill" />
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
                'relative rounded-lg px-3 py-2 text-sm transition-colors',
                selected
                  ? 'text-primary bg-white font-semibold shadow-sm'
                  : 'text-stone-700 hover:text-stone-900',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <p className="text-sm text-stone-600">{active.hint}</p>
    </div>
  );
  return active.value === 'user' ? (
    <UserLookup header={header} />
  ) : (
    <ContentLookup key={active.value} type={active.value} header={header} />
  );
}
