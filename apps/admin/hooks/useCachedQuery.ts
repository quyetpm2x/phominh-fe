import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';

import { adminFetch } from '@/lib/adminApi';
import {
  cacheDelete,
  cacheDeleteWhere,
  cacheGet,
  cacheSet,
  sharedRequest,
} from '@/lib/resource-cache';

interface Entry<T> {
  data: T;
  fetchedAt: number;
}

// Khoá riêng để không đụng cache của useAdminResource (cùng đường dẫn nhưng khác dạng giá trị).
const KEY_PREFIX = 'query:';
const keyOf = (path: string) => `${KEY_PREFIX}${path}`;

/** Đánh dấu 1 danh sách đã cũ — lần mở sau tải mới thay vì dùng cache. */
export function invalidateQuery(path: string): void {
  cacheDelete(keyOf(path));
}

/** Đánh dấu đã cũ mọi danh sách có đường dẫn thoả điều kiện (vd mọi bộ lọc + mọi trang rút tiền). */
export function invalidateQueries(match: (path: string) => boolean): void {
  cacheDeleteWhere((key) => key.startsWith(KEY_PREFIX) && match(key.slice(KEY_PREFIX.length)));
}

/**
 * GET kiểu "cache trước": đã có trong cache (bộ nhớ tab, xoá khi đăng xuất) thì hiện ngay và KHÔNG gọi lại API — chỉ tải
 * khi chưa có hoặc khi gọi `reload()` (nút Tải lại). Khác useAdminResource (luôn tải lại ngầm mỗi lần mở).
 * `mutate` sửa dữ liệu tại chỗ sau thao tác của admin (giữ nguyên mốc fetchedAt).
 */
export function useCachedQuery<T>(path: string) {
  const errorText = useAdminErrorText();
  const [entry, setEntry] = React.useState<{ path: string; value: Entry<T> | null }>(() => ({
    path,
    value: cacheGet<Entry<T>>(keyOf(path)) ?? null,
  }));
  const [error, setError] = React.useState<string | null>(null);
  const [fetching, setFetching] = React.useState(false);
  const latest = React.useRef(0);

  const reload = React.useCallback(async () => {
    const request = ++latest.current;
    setFetching(true);
    setError(null);
    try {
      const data = await sharedRequest(path, () => adminFetch<T>(path));
      const value = { data, fetchedAt: Date.now() };
      cacheSet(keyOf(path), value);
      if (request === latest.current) setEntry({ path, value });
    } catch (err) {
      if (request === latest.current) setError(errorText(err));
    } finally {
      if (request === latest.current) setFetching(false);
    }
  }, [path, errorText]);

  React.useEffect(() => {
    const cached = cacheGet<Entry<T>>(keyOf(path)) ?? null;
    setEntry({ path, value: cached });
    setError(null);
    if (cached) {
      ++latest.current; // bỏ kết quả của lần tải dở cho bộ lọc trước
      setFetching(false);
    } else void reload();
  }, [path, reload]);

  const mutate = React.useCallback(
    (update: (data: T) => T) => {
      setEntry((current) => {
        if (current.path !== path || !current.value) return current;
        const value = { ...current.value, data: update(current.value.data) };
        cacheSet(keyOf(path), value);
        return { path, value };
      });
    },
    [path],
  );

  const value = entry.path === path ? entry.value : (cacheGet<Entry<T>>(keyOf(path)) ?? null);
  return {
    data: value?.data ?? null,
    fetchedAt: value?.fetchedAt ?? null,
    error,
    /** Chưa có gì để hiện (skeleton). */
    loading: value === null && !error,
    /** Đang tải lại trên dữ liệu đang hiện (nút Tải lại quay). */
    refreshing: fetching && value !== null,
    reload,
    mutate,
  };
}
