import type { ButtonHTMLAttributes } from 'react';

export function LoadingSpinner({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-3.5 w-3.5 shrink-0 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin ${className}`}
    />
  );
}

export function LoadingButton({
  loading = false,
  disabled,
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed ${className}`}
    >
      {loading ? <LoadingSpinner /> : null}
      {children}
    </button>
  );
}

export function AdminSkeleton({ rows = 4, compact = false }: { rows?: number; compact?: boolean }) {
  return (
    <div
      role="status"
      aria-label="Đang tải dữ liệu"
      className={`admin-skeleton-in w-full space-y-3 motion-safe:animate-pulse ${compact ? 'py-2' : 'border-border rounded-xl border bg-white/70 p-5'}`}
    >
      <span className="sr-only">Đang tải dữ liệu…</span>
      <div aria-hidden="true" className="mb-4 h-4 w-1/3 rounded bg-stone-200" />
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex items-center gap-3 border-b border-stone-100 pb-3 last:border-0 last:pb-0"
        >
          <div className="h-9 w-9 shrink-0 rounded-lg bg-stone-100" />
          <div className="flex-1 space-y-2">
            <div className={`h-3 rounded bg-stone-200 ${index % 2 ? 'w-2/3' : 'w-4/5'}`} />
            <div className="h-2.5 w-1/2 rounded bg-stone-100" />
          </div>
          <div className="h-6 w-14 rounded-full bg-stone-100" />
        </div>
      ))}
    </div>
  );
}

/**
 * Khung xương nhỏ, đặt đúng chỗ phần tử sẽ hiện (ô chọn, con số, chip, 1 dòng chữ) để không nhảy layout. `className`
 * quyết định kích thước, vd "h-10 w-56" cho ô chọn, "h-7 w-16" cho số lớn. `label` đọc cho trình đọc màn hình; nhiều khối
 * gom trong 1 vùng role="status" thì truyền label="" để từng khối không đọc lặp.
 */
export function SkeletonBlock({
  className = 'h-4 w-24',
  label = 'Đang tải',
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      role={label ? 'status' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={`admin-skeleton-in inline-block rounded-md bg-stone-200/80 motion-safe:animate-pulse ${className}`}
    />
  );
}
