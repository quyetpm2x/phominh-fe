import { cn } from '@pho-minh/ui';
import type * as React from 'react';

// Khung 1 bước của trang E1: số bước (thành dấu ✓ khi xong) + tiêu đề + nút góc phải.
export function StepCard({
  step,
  title,
  done = false,
  action,
  children,
  className,
}: {
  step: number;
  title: string;
  done?: boolean;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('rounded-xl border border-stone-200 bg-white shadow-sm', className)}>
      <header className="flex items-center gap-2.5 px-5 pt-4">
        <span
          aria-hidden="true"
          className={cn(
            'grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold',
            done ? 'bg-admin-green-soft text-admin-green' : 'bg-primary text-white',
          )}
        >
          {done ? '✓' : step}
        </span>
        <h2 className="flex-1 text-base font-semibold text-stone-900">{title}</h2>
        {action}
      </header>
      <div className="px-5 pb-4 pt-3">{children}</div>
    </section>
  );
}
