'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import type { UserAction } from '@/lib/user-action-request';

// Nút mở + danh sách của menu thao tác người dùng (logic mở / đóng ở user-actions-menu.tsx).
export type Item =
  | { type: 'action'; action: UserAction; danger?: boolean }
  | { type: 'copy'; label: string; value: string };

export const MenuButton = React.forwardRef<
  HTMLButtonElement,
  { compact?: boolean; open: boolean; copied: string | null; name: string; onToggle: () => void }
>(function MenuButton(props, ref) {
  return (
    <button
      ref={ref}
      type="button"
      aria-haspopup="menu"
      aria-expanded={props.open}
      aria-label={props.compact ? `Thao tác với ${props.name}` : undefined}
      onClick={props.onToggle}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg text-sm font-medium transition-colors',
        props.compact
          ? 'size-8 justify-center text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          : 'border border-stone-300 bg-white px-3 py-2 text-stone-900 hover:border-stone-400',
        props.open && 'bg-stone-100 text-stone-900',
      )}
    >
      {props.copied && !props.compact ? (
        'Đã chép'
      ) : (
        <>
          {props.compact ? null : 'Thao tác'}
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-4">
            <circle cx="3.5" cy="8" r="1.25" />
            <circle cx="8" cy="8" r="1.25" />
            <circle cx="12.5" cy="8" r="1.25" />
          </svg>
        </>
      )}
      <span aria-live="polite" className="sr-only">
        {props.copied ? `Đã ${props.copied.toLowerCase()}` : ''}
      </span>
    </button>
  );
});

export const MenuList = React.forwardRef<
  HTMLDivElement,
  {
    position: { top: number; right: number };
    groups: { title: string; items: Item[] }[];
    onChoose: (item: Item) => void;
  }
>(function MenuList({ position, groups, onChoose }, ref) {
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };
  return (
    <div
      ref={ref}
      role="menu"
      onKeyDown={onKeyDown}
      style={{ top: position.top, right: position.right }}
      className="admin-select-pop fixed z-50 w-60 rounded-xl border border-stone-200 bg-white py-1.5 shadow-lg"
    >
      {groups.map((group, index) => (
        <div
          key={group.title}
          role="group"
          aria-label={group.title}
          className={cn(index > 0 && 'mt-1.5 border-t border-stone-100 pt-1.5')}
        >
          {group.items.map((item) => {
            const label = item.type === 'copy' ? item.label : item.action.label;
            const danger = item.type === 'action' && item.danger;
            return (
              <button
                key={label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => onChoose(item)}
                className={cn(
                  'block w-full px-3.5 py-2 text-left text-sm focus-visible:outline-none',
                  danger
                    ? 'text-admin-red-text hover:bg-admin-red/5 focus:bg-admin-red/5'
                    : 'text-stone-900 hover:bg-stone-50 focus:bg-stone-50',
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
});
