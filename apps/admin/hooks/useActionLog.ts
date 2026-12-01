import * as React from 'react';

import { useAdminResource } from '@/hooks/useAdminResource';
import { useUrlPage } from '@/hooks/useUrlPage';
import {
  actionsInCategory,
  type ActionCategory,
  type ActionLogItem,
} from '@/lib/action-log-format';
import { actionLogQuery, presetRange, type DatePreset } from '@/lib/action-log-query';

export type CategoryFilter = ActionCategory | 'all';

interface Page {
  items: ActionLogItem[];
  total: number;
  /** atLeast = server đếm tới trần (10.000) rồi dừng. */
  totalKind: 'exact' | 'atLeast';
  page: number;
  pageSize: number;
}
type Actor = { id: string; name: string; email: string };

/** Gõ tìm kiếm thì đợi người dùng ngừng tay mới gọi server. */
function useDebounced(value: string, ms: number) {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

/** Lọc theo ngày: mốc có sẵn (hôm nay, 7 ngày…) hoặc khoảng tự chọn. */
function useDateFilter() {
  const [preset, setPreset] = React.useState<DatePreset>('all');
  const [range, setRange] = React.useState({ from: '', to: '' });
  // "Chọn khoảng ngày" giữ khoảng đang có (trống → điền sẵn 7 ngày qua để sửa tiếp), mốc khác thì tính lại.
  const choosePreset = React.useCallback((value: DatePreset) => {
    setPreset(value);
    setRange((old) =>
      value !== 'custom'
        ? presetRange(value, new Date())
        : old.from || old.to
          ? old
          : presetRange('7d', new Date()),
    );
  }, []);
  const chooseDate = React.useCallback((edge: 'from' | 'to', value: string) => {
    setPreset('custom');
    setRange((old) => ({ ...old, [edge]: value }));
  }, []);
  const resetDates = React.useCallback(() => {
    setPreset('all');
    setRange({ from: '', to: '' });
  }, []);
  return { preset, range, choosePreset, chooseDate, resetDates };
}

// Nhật ký thao tác (A4): lọc theo chữ / nhóm / admin / ngày làm ở server, phân trang số 50 dòng (?page= trên URL).
// Đổi bộ lọc → về trang 1.
export function useActionLog() {
  const [page, setPage] = useUrlPage();
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState<CategoryFilter>('all');
  const [adminId, setAdminId] = React.useState('');
  const { preset, range, choosePreset, chooseDate, resetDates } = useDateFilter();
  const q = useDebounced(query, 300);
  const path = actionLogQuery(
    {
      q,
      actions: category === 'all' ? [] : actionsInCategory(category),
      adminId,
      ...range,
    },
    page,
  );
  const log = useAdminResource<Page>(path);
  // Bọc mọi thay đổi bộ lọc: đổi lọc thì danh sách khác hẳn, quay về trang 1.
  const resetPage = React.useCallback(() => {
    if (page !== 1) setPage(1);
  }, [page, setPage]);
  const withReset =
    <A extends unknown[]>(fn: (...args: A) => void) =>
    (...args: A) => {
      resetPage();
      fn(...args);
    };
  const actors = useAdminResource<Actor[]>('/api/admin/action-logs/actors');

  const clearFilters = React.useCallback(() => {
    setQuery('');
    setCategory('all');
    setAdminId('');
    resetDates();
  }, [resetDates]);

  return {
    logs: log.data?.items ?? [],
    total: log.data?.total ?? 0,
    totalCapped: log.data?.totalKind === 'atLeast',
    pageSize: log.data?.pageSize ?? 50,
    loading: log.loading && !log.data,
    error: log.error,
    page,
    setPage,
    filtering: q.trim() !== '' || category !== 'all' || adminId !== '' || preset !== 'all',
    /** Danh sách admin cho ô lọc đang tải (ô hiện khung xương). */
    adminsLoading: !actors.data && !actors.error,
    admins: (actors.data ?? []).map((a) => ({ value: a.id, label: `${a.name} · ${a.email}` })),
    filters: { query, category, adminId, preset, ...range },
    setQuery: withReset(setQuery),
    setCategory: withReset(setCategory),
    setAdminId: withReset(setAdminId),
    choosePreset: withReset(choosePreset),
    chooseDate: withReset(chooseDate),
    clearFilters: withReset(clearFilters),
  };
}

export type ActionLogState = ReturnType<typeof useActionLog>;
