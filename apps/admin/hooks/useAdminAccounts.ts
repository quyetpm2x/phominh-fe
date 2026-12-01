import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';

import { adminFetch } from '@/lib/adminApi';

export interface AdminAccountItem {
  id: string;
  email: string;
  name: string;
  isOwner: boolean;
  /** Server không trả secret, chỉ cờ đã bật 2FA. */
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

export function useAdminAccounts() {
  const errorText = useAdminErrorText();
  const [admins, setAdmins] = React.useState<AdminAccountItem[] | null>(null);
  const [permissions, setPermissions] = React.useState<PermissionOption[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  // Thao tác ghi đang chạy: 'create' | 'perm:<id>' | '2fa:<id>'.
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

  // Bảng quyền là danh mục cố định nên chỉ tải lại danh sách admin.
  const reloadAdmins = React.useCallback(async () => {
    setAdmins(await adminFetch<AdminAccountItem[]>('/api/admin/admins'));
  }, []);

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
    // Thay toàn bộ tập quyền, không cộng dồn.
    updatePermissions: (adminId: string, permissionKeys: string[]) =>
      mutate(`perm:${adminId}`, `/api/admin/admins/${adminId}/permissions`, {
        method: 'PATCH',
        body: JSON.stringify({ permissionKeys }),
      }),
    // 2FA của Owner chỉ Owner đặt lại được (server chặn). Server đổi dấu phiên nên
    // mọi phiên của người đó bị đăng xuất.
    resetTwoFactor: (adminId: string) =>
      mutate(`2fa:${adminId}`, `/api/admin/admins/${adminId}/2fa`, { method: 'DELETE' }),
  };
}
