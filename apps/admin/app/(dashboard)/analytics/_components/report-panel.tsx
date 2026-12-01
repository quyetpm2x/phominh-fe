import { cn } from '@pho-minh/ui';
import type * as React from 'react';

// Khung báo cáo dùng chung cho mọi tab thống kê: tiêu đề + mô tả ngắn (+ vùng bên phải), nội dung bên dưới.
// `flush` = nội dung tự lo lề (bảng, lưới chỉ số kẻ vạch) — khung không thêm padding.
export function ReportPanel({
  title,
  description,
  aside,
  flush = false,
  className,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  aside?: React.ReactNode;
  flush?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        'admin-panel-in overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm',
        className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-5 pt-4">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-stone-900">{title}</h2>
          {description ? (
            <p className="mt-0.5 max-w-3xl text-xs leading-relaxed text-stone-600">{description}</p>
          ) : null}
        </div>
        {aside}
      </header>
      <div className={flush ? 'mt-3' : 'px-5 pb-5 pt-3'}>{children}</div>
    </section>
  );
}
