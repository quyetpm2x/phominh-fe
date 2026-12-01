import * as React from 'react';

import { adminFetch } from '@/lib/adminApi';
import { cacheGet, cacheSet } from '@/lib/resource-cache';

interface MyPermissions {
  isOwner: boolean;
  permissions: string[];
}

// Quyền của admin đang đăng nhập, tải 1 lần cho cả trang (mỗi dòng bảng đều hỏi — không được gọi API theo từng dòng).
// Tải lỗi thì coi như "chưa biết" và hiện đủ nút: backend vẫn chặn ở từng route nên không mở thêm quyền nào.
// Lưu promise vào resource-cache (xoá khi đăng nhập / đăng xuất) — đổi tài khoản không dùng nhầm quyền cũ.
const KEY = 'permissions:me';

function load(): Promise<MyPermissions | null> {
  const cached = cacheGet<Promise<MyPermissions | null>>(KEY);
  if (cached) return cached;
  const request = adminFetch<MyPermissions>('/api/admin/me/permissions').catch(() => {
    cacheSet(KEY, undefined);
    return null;
  });
  cacheSet(KEY, request);
  return request;
}

/**
 * `can(key)`: true khi có quyền, hoặc khi chưa biết (đang tải / lỗi) — dùng cho nút thao tác.
 * `access`: null khi đang tải; khi lỗi coi như có mọi quyền (backend vẫn chặn) — dùng cho menu trái.
 */
export function useAdminPermissions() {
  const [state, setState] = React.useState<{ data: MyPermissions | null; failed: boolean }>({
    data: null,
    failed: false,
  });
  React.useEffect(() => {
    let alive = true;
    void load().then((data) => alive && setState({ data, failed: data === null }));
    return () => {
      alive = false;
    };
  }, []);
  const { data, failed } = state;
  const can = React.useCallback(
    (key: string) => !data || data.isOwner || data.permissions.includes(key),
    [data],
  );
  const access = data ? { can, isOwner: data.isOwner } : failed ? { can, isOwner: true } : null;
  return { can, access, loaded: data !== null };
}
