'use client';

import { cn } from '@pho-minh/ui';
import type * as React from 'react';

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
  aside?: React.ReactNode;
  /** Viền đỏ cả khối khi có thứ bất thường, vd tính năng đang tạm dừng. */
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
