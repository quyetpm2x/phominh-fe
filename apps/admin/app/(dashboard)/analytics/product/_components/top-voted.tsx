'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { BlockBody } from './block-body';
import { PeriodPicker, dayOptions } from './period-picker';
import { PERIODS, num, productPath, type Period, type TopVotedUser } from './types';
import { useProductBlock } from './use-product-block';

import { AppAvatar } from '@/components/app-avatar';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import { FIELD } from '@/lib/field-styles';

const MEDAL = [
  'bg-admin-amber-soft text-admin-amber-text',
  'bg-stone-200 text-stone-700',
  'bg-primary-soft-100 text-primary',
];

// Nhận nhiều phiếu tin tưởng nhất: kỳ riêng + tìm theo tên (không dấu) / SĐT, tối đa 20 người. Bấm 1 người mở hồ sơ.
export function TopVoted() {
  const [days, setDays] = React.useState<Period>(7);
  const [text, setText] = React.useState('');
  const [search, setSearch] = React.useState('');
  React.useEffect(() => {
    const timer = window.setTimeout(() => setSearch(text.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [text]);
  const state = useProductBlock<TopVotedUser[]>(productPath('top-voted', { days, search }));
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-stone-700">Nhận nhiều phiếu nhất</h3>
        <PeriodPicker
          label="Kỳ xếp hạng"
          value={days}
          options={dayOptions(PERIODS)}
          onChange={setDays}
        />
      </div>
      <input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={100}
        aria-label="Tìm người theo tên hoặc số điện thoại"
        placeholder="Tìm theo tên (không cần dấu) hoặc SĐT…"
        className={cn(FIELD, 'h-9 w-full py-1.5 text-sm')}
      />
      <BlockBody state={state} rows={4}>
        {(users) => <VotedList users={users} searching={search !== ''} />}
      </BlockBody>
    </div>
  );
}

function VotedList({ users, searching }: { users: TopVotedUser[]; searching: boolean }) {
  const openUser = useAdminUserModal();
  if (users.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-stone-600">
        {searching ? 'Không ai khớp ô tìm trong kỳ này.' : 'Chưa ai nhận phiếu trong kỳ này.'}
      </p>
    );
  }
  return (
    <ol className="-mx-2 max-h-[26rem] overflow-y-auto">
      {users.map((user, index) => (
        <li key={user.userId}>
          <button
            type="button"
            onClick={() => openUser(user.userId)}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-stone-50"
          >
            <span
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                MEDAL[index] ?? 'text-stone-500',
              )}
            >
              {index + 1}
            </span>
            <AppAvatar name={user.name ?? '?'} size={30} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-stone-900">
                {user.name ?? 'Chưa có tên'}
              </span>
              <span className="block text-xs tabular-nums text-stone-500">{user.phoneNumber}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-stone-900">
              +{num(user.votes)}
              <span className="ml-1 text-xs font-normal text-stone-500">phiếu</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
