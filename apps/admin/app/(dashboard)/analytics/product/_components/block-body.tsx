import { cn } from '@pho-minh/ui';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';

// Thân 1 khối: lỗi / khung xương lần đầu / dữ liệu. Đang tải bộ lọc mới thì số cũ mờ đi (không nhảy layout).
export function BlockBody<T>({
  state,
  rows = 2,
  children,
}: {
  state: { data: T | null; stale: boolean; error: string | null };
  rows?: number;
  children: (data: T) => React.ReactNode;
}) {
  if (state.error && !state.data) return <AdminError message={state.error} className="m-5" />;
  if (!state.data) {
    return (
      <div className="px-5 pb-5">
        <AdminSkeleton rows={rows} compact />
      </div>
    );
  }
  return (
    <div
      aria-busy={state.stale}
      className={cn('transition-opacity duration-200', state.stale && 'opacity-50')}
    >
      {children(state.data)}
    </div>
  );
}
