'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { shortId } from '@/lib/action-log-format';

function useCopy(id: string) {
  const [copied, setCopied] = React.useState(false);
  const copy = () =>
    void navigator.clipboard?.writeText(id).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  return { copied, copy };
}

// 1 mã (UUID) rút gọn trong 1 ô riêng: "Bài 161ef495 ⧉". Nhãn nhạt, mã font đơn cách cho dễ đối chiếu, icon chép nhạt
// (đậm lên khi rê), chép xong hiện dấu tích. Rê chuột xem mã đầy đủ.
export function IdChip({ label, id }: { label: string; id: string }) {
  const { copied, copy } = useCopy(id);
  return (
    <button
      type="button"
      title={`${id} — bấm để sao chép`}
      aria-label={`Sao chép mã ${label.toLowerCase()} ${id}`}
      onClick={copy}
      className="group inline-flex items-center gap-1.5 rounded-lg bg-stone-50 px-2 py-1 text-xs ring-1 ring-inset ring-stone-200 transition-colors hover:bg-white hover:ring-stone-300 focus-visible:bg-white"
    >
      <span className="text-stone-600">{label}</span>
      <span className="font-mono text-[0.8rem] text-stone-900">{shortId(id).replace('…', '')}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          'size-3.5 transition-colors',
          copied ? 'text-admin-green' : 'text-stone-400 group-hover:text-stone-700',
        )}
      >
        {copied ? (
          <path d="m3.5 8.5 3 3 6-7" />
        ) : (
          <>
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
            <path d="M10.5 3.5v-.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5" />
          </>
        )}
      </svg>
    </button>
  );
}

// Nhiều mã cạnh nhau: mỗi mã 1 ô riêng, cách nhau 1 khoảng — tách khỏi dòng thông tin (giờ đăng, ảnh thư viện…).
export function IdGroup({
  items,
  className,
}: {
  items: readonly { label: string; id: string }[];
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {items.map((item) => (
        <IdChip key={item.label} label={item.label} id={item.id} />
      ))}
    </div>
  );
}
