'use client';

import { cn } from '@pho-minh/ui';
import type * as React from 'react';

import { SkeletonBlock } from '@/components/admin-loading';
import { TabIndicator } from '@/components/tab-indicator';

// Khuôn thanh lọc dùng chung cho mọi danh sách admin (I1, I2, J1, B*, C*, E*, A3, H1…): hàng trên là tab trạng thái có gạch
// trượt + thông tin bên phải (tổng, cập nhật lúc…); hàng dưới là ô tìm + ô chọn lọc + "Xoá bộ lọc". Trang nào không có tab
// thì chỉ có hàng dưới.

export interface UnderlineTab<T> {
  value: T;
  label: string;
  /** Số nhỏ cạnh nhãn (vd số việc chờ); bỏ trống thì không hiện, null = đang tải (khung xương đúng chỗ số). */
  count?: number | null;
}

export function UnderlineTabs<T>({
  label,
  tabs,
  value,
  onChange,
  getKey = String,
}: {
  /** Tên nhóm tab cho trình đọc màn hình. */
  label: string;
  tabs: readonly UnderlineTab<T>[];
  value: T;
  onChange: (value: T) => void;
  getKey?: (value: T) => string;
}) {
  return (
    <div role="tablist" aria-label={label} className="relative -mb-px flex gap-1 overflow-x-auto">
      <TabIndicator />
      {tabs.map((tab) => {
        const active = getKey(tab.value) === getKey(value);
        return (
          <button
            key={getKey(tab.value)}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              'flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm',
              active
                ? 'border-primary text-primary font-semibold'
                : 'border-transparent text-stone-600 hover:border-stone-300 hover:text-stone-900',
            )}
          >
            {tab.label}
            <TabCount count={tab.count} />
          </button>
        );
      })}
    </div>
  );
}

export function ToolbarCard({
  tabs,
  aside,
  children,
  flush = false,
  className,
}: {
  /** Hàng tab (thường là <UnderlineTabs>). */
  tabs?: React.ReactNode;
  /** Bên phải hàng tab: tổng số khớp, "Cập nhật lúc…", nút Tải lại. */
  aside?: React.ReactNode;
  /** Hàng lọc: <SearchInput>, <AdminSelect size="sm">, <ClearFiltersButton>. */
  children?: React.ReactNode;
  /** true = nằm sát trên bảng trong cùng 1 khung (không viền / bo riêng). */
  flush?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        flush
          ? 'border-b border-stone-200'
          : 'mb-3 rounded-xl border border-stone-200 bg-white shadow-sm',
        className,
      )}
    >
      {tabs || aside ? (
        <div
          className={cn(
            'flex flex-wrap items-end justify-between gap-x-6 px-3',
            children ? 'border-b border-stone-100' : null,
          )}
        >
          {tabs ?? <span />}
          {aside ? (
            <div className="flex items-center gap-3 pb-2 text-xs text-stone-600">{aside}</div>
          ) : null}
        </div>
      ) : null}
      {children ? <div className="flex flex-wrap items-center gap-2 p-3">{children}</div> : null}
    </div>
  );
}

function TabCount({ count }: { count: number | null | undefined }) {
  if (count === undefined) return null;
  if (count === null) return <SkeletonBlock label="" className="h-5 w-6 rounded-full" />;
  return (
    <span className="rounded-full bg-stone-100 px-1.5 text-[11px] font-semibold tabular-nums leading-5 text-stone-600">
      {count.toLocaleString('vi-VN')}
    </span>
  );
}

/** "<b>12</b> yêu cầu" — tổng số khớp bộ lọc đặt ở `aside`; count null = đang tải. */
export function MatchCount({ count, unit }: { count: number | null; unit: string }) {
  if (count === null) return <SkeletonBlock label={`Đang đếm ${unit}`} className="h-4 w-24" />;
  return (
    <span className="tabular-nums">
      <span className="font-semibold text-stone-900">{count.toLocaleString('vi-VN')}</span> {unit}
    </span>
  );
}
