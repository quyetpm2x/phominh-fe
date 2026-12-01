'use client';

import { AdminDialog, AdminDialogFooter, DialogCancelButton } from '@/components/admin-dialog';
import { AdminError } from '@/components/admin-error';
import { LoadingButton } from '@/components/admin-loading';
import { PermissionGroups, usePermissionSelection } from '@/components/permission-groups';
import type { AdminAccountItem, PermissionOption } from '@/hooks/useAdminAccounts';

// Sửa/thu hồi quyền admin đã cấp (tai-lieu-chuc-nang.md #112) — tick lại rồi lưu THẲNG (thay toàn bộ, không cộng dồn).
export function EditAdminPermissionsDialog({
  admin,
  permissions,
  saving,
  error,
  onSave,
  onClose,
}: {
  admin: AdminAccountItem;
  permissions: PermissionOption[];
  saving: boolean;
  error: string | null;
  /** Trả về true khi lưu xong — hộp thoại tự đóng (có hiệu ứng). */
  onSave: (permissionKeys: string[]) => Promise<boolean>;
  onClose: () => void;
}) {
  const { selected, toggle, setMany } = usePermissionSelection(admin.permissionKeys);
  return (
    <AdminDialog
      title={`Sửa quyền của ${admin.name}`}
      description={admin.email}
      onClose={onClose}
      className="max-w-3xl"
    >
      {(close) => (
        <div className="mt-4">
          <AdminError message={error} className="mb-3 text-sm" />
          <PermissionGroups
            permissions={permissions}
            selected={selected}
            onToggle={toggle}
            onSetMany={setMany}
          />
          <AdminDialogFooter>
            <DialogCancelButton />
            <LoadingButton
              loading={saving}
              type="button"
              disabled={saving}
              onClick={() => void onSave([...selected]).then((ok) => ok && close())}
              className="bg-primary rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? 'Đang lưu…' : 'Lưu quyền'}
            </LoadingButton>
          </AdminDialogFooter>
        </div>
      )}
    </AdminDialog>
  );
}
