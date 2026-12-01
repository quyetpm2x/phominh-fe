import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';

import { pageFromParam } from '@/lib/pagination';

/**
 * Trang 1 thì bỏ tham số cho URL gọn, giữ nguyên các tham số khác.
 * Trang dùng hook này phải nằm trong <Suspense> vì Next.js bắt buộc với useSearchParams.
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

/** ?page= vượt số trang (gõ tay URL, dữ liệu vừa ít đi) thì nhảy về trang cuối khi đã biết tổng. */
export function useClampPage({
  page,
  totalPages,
  ready,
  setPage,
}: {
  page: number;
  totalPages: number;
  /** Chưa biết tổng thì không kẹp, tránh nhảy nhầm về trang 1. */
  ready: boolean;
  setPage: (page: number) => void;
}) {
  React.useEffect(() => {
    if (ready && page > totalPages) setPage(totalPages);
  }, [ready, page, totalPages, setPage]);
}
