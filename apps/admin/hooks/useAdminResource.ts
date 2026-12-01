import { useRouter } from 'next/navigation';
import * as React from 'react';

import { AdminApiError, adminFetch, isSessionExpired } from '@/lib/adminApi';
import { cacheGet, cacheSet, sharedRequest } from '@/lib/resource-cache';

/** Lỗi gọi API thành câu hiển thị; phiên admin hết hạn thì chuyển về đăng nhập (trả null). */
export function useAdminErrorText() {
  const router = useRouter();
  return React.useCallback(
    (err: unknown): string | null => {
      if (isSessionExpired(err)) {
        router.push('/login');
        return null;
      }
      return err instanceof AdminApiError ? err.message : 'Không kết nối được máy chủ';
    },
    [router],
  );
}

/**
 * Tải 1 tài nguyên GET; `path` null thì chưa tải. Lỗi giữ riêng để trang hiện lỗi thay vì số liệu rỗng.
 * Có cache (lib/resource-cache): đã từng tải thì trả ngay dữ liệu cũ và tải lại ngầm — `loading` chỉ true khi CHƯA có gì
 * để hiện (skeleton), `refreshing` true khi đang tải lại trên dữ liệu đang hiện.
 */
export function useAdminResource<T>(path: string | null) {
  const errorText = useAdminErrorText();
  const [state, setState] = React.useState<{
    path: string | null;
    data: T | null;
    error: string | null;
  }>({ path: null, data: null, error: null });
  const [loading, setLoading] = React.useState(false);
  const latest = React.useRef(0);
  const controller = React.useRef<AbortController | null>(null);
  // `shared`: lần tải tự động khi mở màn — dùng chung request cùng đường dẫn đang chạy (không gọi trùng). `reload()` gọi tay
  // (sau khi sửa dữ liệu) luôn gửi request mới để không nhận về bản cũ.
  const load = React.useCallback(
    async (shared: boolean) => {
      controller.current?.abort();
      const request = ++latest.current;
      if (!path) {
        setLoading(false);
        return;
      }
      const abort = new AbortController();
      controller.current = abort;
      setLoading(true);
      setState((old) => ({
        path,
        data: old.path === path ? old.data : (cacheGet<T>(path) ?? null),
        error: null,
      }));
      try {
        const data = shared
          ? await sharedRequest(path, () => adminFetch<T>(path))
          : await adminFetch<T>(path, { signal: abort.signal });
        cacheSet(path, data);
        if (request === latest.current) setState({ path, data, error: null });
      } catch (err) {
        if (!abort.signal.aborted && request === latest.current)
          setState((old) => ({ ...old, error: errorText(err) }));
      } finally {
        if (request === latest.current) setLoading(false);
      }
    },
    [path, errorText],
  );
  const reload = React.useCallback(() => load(false), [load]);
  const cancel = React.useCallback(() => {
    ++latest.current;
    controller.current?.abort();
  }, []);
  React.useEffect(() => {
    void load(true);
    return cancel;
  }, [load, cancel]);
  const data = state.path === path ? state.data : path ? (cacheGet<T>(path) ?? null) : null;
  const error = state.path === path ? state.error : null;
  return {
    data,
    error,
    reload,
    loading: !!path && data === null && (loading || state.path !== path),
    refreshing: loading && data !== null,
  };
}
