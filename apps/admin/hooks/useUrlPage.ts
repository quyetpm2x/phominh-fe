import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';

import { pageFromParam } from '@/lib/pagination';

/**
 * Trang hiện tại nằm trên URL (?page=3) — tải lại / gửi link / bấm Back đều về đúng trang. Trang 1 thì bỏ tham số cho URL
 * gọn. Giữ nguyên các tham số khác. Trang dùng hook này phải nằm trong <Suspense> (Next.js bắt buộc với useSearchParams).
 */
export function useUrlPage(): [number, (page: number) => void] {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const page = pageFromParam(params.get('page'));
  const setPage = React.useCallback(
    (next: number) => {
      const query = new URLSearchParams(params.toString());
      if (next > 1) query.set('page', String(next));
      else query.delete('page');
      const search = query.toString();
      router.push(search ? `${pathname}?${search}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );
  return [page, setPage];
}

/** ?page= vượt quá số trang (gõ tay URL, hoặc dữ liệu vừa ít đi) → nhảy về trang cuối sau khi đã biết tổng. */
export function useClampPage(
  page: number,
  totalPages: number,
  ready: boolean,
  setPage: (page: number) => void,
) {
  React.useEffect(() => {
    if (ready && page > totalPages) setPage(totalPages);
  }, [ready, page, totalPages, setPage]);
}
