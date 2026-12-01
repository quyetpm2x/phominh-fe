import * as React from 'react';

import { AdminApiError, adminFetch } from '@/lib/adminApi';

export interface UserLookupResult {
  id: string;
  nickname: string | null;
  realName: string | null;
  phoneNumber: string;
}

/** Tra tài khoản theo SĐT; lỗi trả về cho ô tìm hiện tại chỗ (không đẩy lên thông báo lỗi đầu trang). */
export async function lookupByPhone(
  phone: string,
): Promise<{ user: UserLookupResult; error: null } | { user: null; error: string }> {
  try {
    const user = await adminFetch<UserLookupResult>(
      `/api/admin/collaborators/lookup?query=${encodeURIComponent(phone.trim())}`,
    );
    return { user, error: null };
  } catch (err) {
    return {
      user: null,
      error: err instanceof AdminApiError ? err.message : 'Không tìm thấy tài khoản này',
    };
  }
}

// Hành động sửa đổi cho màn Quản lý cộng tác viên — tách khỏi useCollaborators (chỉ load danh
// sách) để mỗi hook giữ dưới 60 dòng.
export function useCollaboratorActions(
  reload: () => Promise<void>,
  setError: (e: string | null) => void,
) {
  const [savingId, setSavingId] = React.useState<string | null>(null);

  async function withSaving(userId: string, action: () => Promise<void>, failMsg: string) {
    setSavingId(userId);
    setError(null);
    try {
      await action();
      await reload();
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : failMsg);
    } finally {
      setSavingId(null);
    }
  }

  const unmarkCollaborator = (userId: string) =>
    withSaving(
      userId,
      () => adminFetch(`/api/admin/collaborators/${userId}`, { method: 'DELETE' }),
      'Không bỏ đánh dấu được',
    );

  const setKpiTarget = (
    userId: string,
    target: { postsTarget: number; votesTarget: number; commentsTarget: number },
  ) =>
    withSaving(
      userId,
      () =>
        adminFetch(`/api/admin/collaborators/${userId}/kpi-target`, {
          method: 'PATCH',
          body: JSON.stringify(target),
        }),
      'Không lưu được mục tiêu',
    );

  return { savingId, unmarkCollaborator, setKpiTarget };
}

export interface CreateCollaboratorInput {
  userId: string;
  name: string;
  email: string;
  password: string;
  permissionKeys: string[];
}

/** Tick lại toàn bộ quyền cho tài khoản admin của CTV. Trả câu lỗi (vd server từ chối cấp); null = thành công. */
export async function updateAdminPermissions(
  adminId: string,
  permissionKeys: string[],
): Promise<string | null> {
  try {
    await adminFetch(`/api/admin/admins/${adminId}/permissions`, {
      method: 'PATCH',
      body: JSON.stringify({ permissionKeys }),
    });
    return null;
  } catch (err) {
    return err instanceof AdminApiError ? err.message : 'Không lưu được quyền';
  }
}

/** Đặt mật khẩu mới cho tài khoản admin của CTV. Trả câu lỗi để hộp thoại hiện tại chỗ; null = thành công. */
export async function resetAdminPassword(
  adminId: string,
  newPassword: string,
): Promise<string | null> {
  try {
    await adminFetch(`/api/admin/admins/${adminId}/password`, {
      method: 'PATCH',
      body: JSON.stringify({ newPassword }),
    });
    return null;
  } catch (err) {
    return err instanceof AdminApiError ? err.message : 'Không đổi được mật khẩu';
  }
}

/** Thêm CTV kèm tài khoản đăng nhập admin. Trả câu lỗi để hộp thoại hiện tại chỗ; null = thành công. */
export async function createCollaborator(input: CreateCollaboratorInput): Promise<string | null> {
  try {
    await adminFetch('/api/admin/collaborators', { method: 'POST', body: JSON.stringify(input) });
    return null;
  } catch (err) {
    return err instanceof AdminApiError ? err.message : 'Không thêm được cộng tác viên';
  }
}
