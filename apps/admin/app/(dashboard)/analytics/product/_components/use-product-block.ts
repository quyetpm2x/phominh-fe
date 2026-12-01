import * as React from 'react';

import { useAdminResource } from '@/hooks/useAdminResource';

/** Đổi bộ lọc thì giữ số cũ (`stale`) tới khi có số mới, thay vì nháy về khung xương. */
export function useProductBlock<T>(path: string) {
  const { data, error } = useAdminResource<T>(path);
  const last = React.useRef<T | null>(null);
  if (data !== null) last.current = data;
  const shown = data ?? last.current;
  // `loading` chỉ khi chưa có số nào để hiện.
  return {
    data: shown,
    stale: data === null && last.current !== null,
    loading: shown === null && !error,
    error,
  };
}
