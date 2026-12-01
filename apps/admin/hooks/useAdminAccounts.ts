import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';

import { adminFetch } from '@/lib/adminApi';

export interface AdminAccountItem {
  id: string;
  email: string;
  name: string;
  isOwner: boolean;
  /** Đang bật xác thực 2 lớp (server không trả secret). */
  twoFactorEnabled: boolean;
  createdAt: string;
  permissionKeys: string[];
}

export interface PermissionOption {
  id: string;
  permissionKey: string;
  label: string;
  groupName: string;
}

export interface CreateAdminInput {
  email: string;
  password: string;
  name: string;
  permissionKeys: string[];
}

// Tạo + xem danh sách tài khoản admin (tai-lieu-chuc-nang.md #111/#113) — trước đây nút "Thêm
// admin" không có onClick nào và không có route liệt kê admin hiện có.
export function useAdminAccounts() {
  const errorText = useAdminErrorText();
  const [admins, setAdmins] = React.useState<AdminAccountItem[] | null>(null);
  const [permissions, setPermissions] = React.useState<PermissionOption[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  // Thao tác ghi đang chạy: 'create' | 'perm:<id>' | '2fa:<id>' — suy ra creating / savingId / resettingId.
  const [busy, setBusy] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setError(null);
    try {
      const [adminList, permissionList] = await Promise.all([
        adminFetch<AdminAccountItem[]>('/api/admin/admins'),
        adminFetch<PermissionOption[]>('/api/admin/permissions'),
      ]);
      setAdmins(adminList);
      setPermissions(permissionList);
    } catch (err) {
      setError(errorText(err));
    }
  }, [errorText]);

  React.useEffect(() => {
    void load();
  }, [load]);

  // Sau 1 thao tác chỉ danh sách admin đổi — bảng quyền là danh mục cố định, không tải lại.
  const reloadAdmins = React.useCallback(async () => {
    setAdmins(await adminFetch<AdminAccountItem[]>('/api/admin/admins'));
  }, []);

  /** Chạy 1 thao tác ghi rồi tải lại danh sách; lỗi hiện ở `error`. */
  async function mutate(key: string, path: string, init: RequestInit): Promise<boolean> {
    setBusy(key);
    setError(null);
    try {
      await adminFetch(path, init);
      await reloadAdmins();
      return true;
    } catch (err) {
      setError(errorText(err));
      return false;
    } finally {
      setBusy(null);
    }
  }
  const idOf = (prefix: string) => (busy?.startsWith(prefix) ? busy.slice(prefix.length) : null);

  return {
    admins,
    permissions,
    error,
    creating: busy === 'create',
    savingId: idOf('perm:'),
    resettingId: idOf('2fa:'),
    createAdmin: (input: CreateAdminInput) =>
      mutate('create', '/api/admin/admins', { method: 'POST', body: JSON.stringify(input) }),
    // Sửa/thu hồi quyền admin đã cấp (tai-lieu-chuc-nang.md #112) — thay THẲNG toàn bộ tập quyền.
    updatePermissions: (adminId: string, permissionKeys: string[]) =>
      mutate(`perm:${adminId}`, `/api/admin/admins/${adminId}/permissions`, {
        method: 'PATCH',
        body: JSON.stringify({ permissionKeys }),
      }),
    // Admin mất điện thoại: tắt 2FA của người đó (cần manage_admins; 2FA của Owner chỉ Owner đặt lại được — server chặn).
    // Server đổi dấu phiên nên mọi phiên của người đó bị đăng xuất, và ghi nhật ký thao tác `reset_2fa`.
    resetTwoFactor: (adminId: string) =>
      mutate(`2fa:${adminId}`, `/api/admin/admins/${adminId}/2fa`, { method: 'DELETE' }),
  };
}
