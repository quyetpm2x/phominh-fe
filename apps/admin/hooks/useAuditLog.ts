import * as React from 'react';

import { useAdminResource } from '@/hooks/useAdminResource';
import { useUrlPage } from '@/hooks/useUrlPage';
import { collapseRepeats, type AccessLogEntry, type AuditLogItem } from '@/lib/access-log-format';
import type { TotalKind } from '@/lib/total-count';

interface Page {
  items: AuditLogItem[];
  total: number;
  /** exact / estimate (không lọc, bảng lớn) / atLeast (có lọc, khớp quá 10.000). */
  totalKind?: TotalKind;
  page: number;
  pageSize: number;
}
type Admin = { id: string; name: string; email: string };

/** Gõ tìm kiếm thì đợi ngừng tay 300ms mới gọi server. */
function useDebounced(value: string) {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), 300);
    return () => window.clearTimeout(timer);
  }, [value]);
  return debounced;
}

function auditLogPath(filter: { dataType?: string; adminId: string; q: string }, page: number) {
  const params = new URLSearchParams();
  if (filter.dataType) params.set('dataType', filter.dataType);
  if (filter.adminId) params.set('adminId', filter.adminId);
  if (filter.q.trim()) params.set('q', filter.q.trim());
  if (page > 1) params.set('page', String(page));
  const text = params.toString();
  return `/api/admin/sensitive-access-logs${text ? `?${text}` : ''}`;
}

// Log truy cập dữ liệu nhạy cảm (tai-lieu-chuc-nang.md #105). Loại dữ liệu / admin / chữ lọc ở server, phân trang số 50
// dòng (?page= trên URL); đổi bộ lọc → về trang 1. Các lần xem liền nhau gom lại trong phạm vi trang đang xem.
export function useAuditLog() {
  const [page, setPage] = useUrlPage();
  const [dataType, setDataType] = React.useState<string | undefined>(undefined);
  const [query, setQuery] = React.useState('');
  const [adminId, setAdminId] = React.useState('');
  const q = useDebounced(query);
  const { data, error, loading } = useAdminResource<Page>(
    auditLogPath({ dataType, adminId, q }, page),
  );
  const adminList = useAdminResource<Admin[]>('/api/admin/sensitive-access-logs/admins');
  const entries: AccessLogEntry[] = React.useMemo(() => collapseRepeats(data?.items ?? []), [data]);
  const withReset =
    <A extends unknown[]>(fn: (...args: A) => void) =>
    (...args: A) => {
      if (page !== 1) setPage(1);
      fn(...args);
    };
  return {
    entries,
    total: data?.total ?? 0,
    totalKind: data?.totalKind ?? null,
    pageSize: data?.pageSize ?? 50,
    page,
    setPage,
    /** Danh sách admin cho ô lọc đang tải (ô hiện khung xương). */
    adminsLoading: !adminList.data && !adminList.error,
    admins: (adminList.data ?? []).map((a) => ({ value: a.id, label: a.name })),
    error,
    loading: loading && !data,
    filtering: Boolean(dataType || q.trim() || adminId),
    clearFilters: withReset(() => {
      setDataType(undefined);
      setQuery('');
      setAdminId('');
    }),
    dataType,
    setDataType: withReset(setDataType),
    query,
    setQuery: withReset(setQuery),
    adminId,
    setAdminId: withReset(setAdminId),
  };
}

export type AuditLogState = ReturnType<typeof useAuditLog>;
