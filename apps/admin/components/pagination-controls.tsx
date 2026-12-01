'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { clampPage, pageItems } from '@/lib/pagination';

const BUTTON =
  'inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-sm tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-40';
const IDLE = 'border-stone-200 bg-white text-stone-700 hover:border-stone-400 hover:text-stone-900';

// Phân trang dưới các bảng danh sách có tổng số (người dùng C1, bài đăng J1): ‹ 1 2 3 … 8 9 10 › + ô nhảy tới trang.
export function PaginationControls({
  page,
  totalPages,
  total,
  totalText,
  unit,
  loading,
  onChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  /** Chữ thay cho số tổng khi backend không đếm đủ, VD "hơn 10.000" (lib/total-count). */
  totalText?: string;
  /** Danh từ đếm, VD "người dùng", "bài đăng". */
  unit: string;
  loading: boolean;
  onChange: (page: number) => void;
}) {
  const go = (next: number) => {
    const target = clampPage(next, totalPages);
    if (target !== page) onChange(target);
  };
  return (
    <nav
      aria-label="Phân trang"
      className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-sm text-stone-600"
    >
      <span aria-live="polite" className="tabular-nums">
        Trang {page.toLocaleString('vi-VN')}/{totalPages.toLocaleString('vi-VN')} ·{' '}
        {totalText ?? total.toLocaleString('vi-VN')} {unit}
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          aria-label="Trang trước"
          disabled={loading || page <= 1}
          onClick={() => go(page - 1)}
          className={cn(BUTTON, IDLE)}
        >
          ‹
        </button>
        <PageNumbers page={page} totalPages={totalPages} loading={loading} onGo={go} />
        <button
          type="button"
          aria-label="Trang sau"
          disabled={loading || page >= totalPages}
          onClick={() => go(page + 1)}
          className={cn(BUTTON, IDLE)}
        >
          ›
        </button>
        {totalPages > 7 ? <JumpToPage totalPages={totalPages} onGo={go} /> : null}
      </div>
    </nav>
  );
}

function PageNumbers(props: {
  page: number;
  totalPages: number;
  loading: boolean;
  onGo: (page: number) => void;
}) {
  const { page, totalPages, loading, onGo } = props;
  return (
    <>
      {pageItems(page, totalPages).map((item, index) =>
        item === 'gap' ? (
          <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-stone-400">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Trang ${item}`}
            aria-current={item === page ? 'page' : undefined}
            disabled={loading && item !== page}
            onClick={() => onGo(item)}
            className={cn(
              BUTTON,
              item === page ? 'border-primary bg-primary font-semibold text-white' : IDLE,
            )}
          >
            {item.toLocaleString('vi-VN')}
          </button>
        ),
      )}
    </>
  );
}

// Nhảy thẳng tới 1 trang: gõ số rồi Enter / bấm "Đi"; số ngoài khoảng được kẹp về trang đầu / cuối.
function JumpToPage({ totalPages, onGo }: { totalPages: number; onGo: (page: number) => void }) {
  const [value, setValue] = React.useState('');
  return (
    <form
      className="ml-2 flex items-center gap-1.5"
      onSubmit={(event) => {
        event.preventDefault();
        const page = Number(value);
        if (!value || !Number.isFinite(page)) return;
        onGo(page);
        setValue('');
      }}
    >
      <label htmlFor="jump-to-page" className="whitespace-nowrap text-xs">
        Tới trang
      </label>
      <input
        id="jump-to-page"
        inputMode="numeric"
        pattern="[0-9]*"
        value={value}
        onChange={(event) => setValue(event.target.value.replace(/\D/g, ''))}
        placeholder={`1–${totalPages}`}
        className="focus:border-primary h-8 w-20 rounded-md border border-stone-300 bg-white px-2 text-sm tabular-nums outline-none"
      />
      <button type="submit" disabled={!value} className={cn(BUTTON, IDLE, 'px-3')}>
        Đi
      </button>
    </form>
  );
}
