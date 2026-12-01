import * as React from 'react';

import { useAdminResource } from '@/hooks/useAdminResource';
import { useUrlPage } from '@/hooks/useUrlPage';
import { useOnUserChanged } from '@/hooks/useUserAction';
import {
  EMPTY_LOCKED_FILTERS,
  lockedUsersPath,
  mergeLockedFilters,
  type LockedFilter,
  type LockedFilters,
} from '@/lib/locked-users-query';

export interface LockedUserItem {
  id: string;
  name: string;
  nickname: string | null;
  phoneNumber: string;
  status: 'restricted' | 'banned';
  reason: string | null;
  restrictedUntil: string | null;
  changedAt: string | null;
  changedBy: string | null;
}

interface LockedPage {
  items: LockedUserItem[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<LockedFilter, number>;
}

const EMPTY_COUNTS: Record<LockedFilter, number> = { all: 0, restricted: 0, banned: 0 };

// Tài khoản đang bị hạn chế / khoá (C5): tab + ô tìm + thời hạn, lọc và phân trang số 30 dòng ở server (?page= trên URL),
// số đếm từng tab do server trả. Đổi lọc → trang 1. Xử lý ai đó (ở C5, C1 hay modal hồ sơ) thì tải lại trang đang xem.
export function useLockedUsers() {
  const [page, setPage] = useUrlPage();
  const [filters, setFiltersState] = React.useState<LockedFilters>(EMPTY_LOCKED_FILTERS);
  const { data, error, reload } = useAdminResource<LockedPage>(lockedUsersPath(filters, page));
  useOnUserChanged(null, () => void reload());
  const setFilters = (patch: Partial<LockedFilters>) => {
    if (page !== 1) setPage(1);
    setFiltersState((current) => mergeLockedFilters(current, patch));
  };
  return {
    users: data?.items ?? null,
    total: data?.total ?? 0,
    pageSize: data?.pageSize ?? 30,
    counts: data?.counts ?? EMPTY_COUNTS,
    page,
    setPage,
    error,
    filters,
    setFilters,
  };
}
