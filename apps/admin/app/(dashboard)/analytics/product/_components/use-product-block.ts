import * as React from 'react';

import { useAdminResource } from '@/hooks/useAdminResource';

/**
 * Dữ liệu 1 khối G10. Đổi kỳ / ô tìm → giữ số cũ (mờ đi) tới khi có số mới, thay vì nháy về khung xương. `stale` = đang
 * hiện số của bộ lọc trước.
 */
export function useProductBlock<T>(path: string) {
  const { data, error } = useAdminResource<T>(path);
  const last = React.useRef<T | null>(null);
  if (data !== null) last.current = data;
  const shown = data ?? last.current;
  // `loading`: chưa có số nào để hiện (lần tải đầu) → các ô số ngoài BlockBody (vd Headline ở góc) hiện khung xương.
  return {
    data: shown,
    stale: data === null && last.current !== null,
    loading: shown === null && !error,
    error,
  };
}
