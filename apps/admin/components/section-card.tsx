'use client';

import { cn } from '@pho-minh/ui';
import type * as React from 'react';

// Khối trắng của trang cài đặt (A5, A7…): đầu khối có tiêu đề + 1 câu mô tả + tóm tắt bên phải, thân là các dòng ngăn
// bằng đường kẻ. Có id để mục lục (SectionNav) nhảy tới.
export function Section({
  id,
  title,
  description,
  aside,
  alert = false,
  children,
}: {
  id: string;
  title: string;
  description: string;
  /** Góc phải đầu khối: trạng thái tóm tắt của cả nhóm. */
  aside?: React.ReactNode;
  /** Viền đỏ cả khối — có thứ đang ở trạng thái bất thường (VD tính năng đang bị tạm dừng). */
  alert?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        'scroll-mt-6 rounded-xl border bg-white shadow-sm',
        alert ? 'border-admin-red ring-admin-red-soft-border ring-2' : 'border-stone-200',
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 px-5 py-4">
        <div className="min-w-0">
          <h2 id={`${id}-title`} className="text-base font-semibold text-stone-900">
            {title}
          </h2>
          <p className="mt-0.5 max-w-prose text-sm text-stone-600">{description}</p>
        </div>
        {aside}
      </header>
      <div className="divide-y divide-stone-200">{children}</div>
    </section>
  );
}
