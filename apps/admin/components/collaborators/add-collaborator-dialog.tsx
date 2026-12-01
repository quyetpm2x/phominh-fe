'use client';

import * as React from 'react';

import { LoginFields, type LoginValue } from './login-fields';
import { FoundUserCard, PhoneSearch } from './phone-search';

import { AdminDialog, AdminDialogFooter, DialogCancelButton } from '@/components/admin-dialog';
import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { PermissionGroups, usePermissionSelection } from '@/components/permission-groups';
import type { PermissionOption } from '@/hooks/useAdminAccounts';
import { useAdminResource } from '@/hooks/useAdminResource';
import {
  createCollaborator,
  type CreateCollaboratorInput,
  type UserLookupResult,
} from '@/hooks/useCollaboratorActions';
import { displayName } from '@/lib/post-detail-labels';

/** CTV mới mặc định chỉ được Đăng bài khởi động (E1); tick thêm nếu cần. */
const DEFAULT_PERMISSIONS = ['seed_content'];

// Thêm cộng tác viên (E4) — 3 bước trong 1 hộp thoại: (1) tài khoản app theo SĐT (tính KPI), (2) đăng nhập trang
// admin (email + mật khẩu tạm), (3) quyền theo chức năng = những trang CTV vào được. Nút Tạo chỉ bật khi đủ cả 3.
export function AddCollaboratorDialog({
  onDone,
  onClose,
}: {
  /** Tạo xong → tải lại danh sách. */
  onDone: () => void;
  onClose: () => void;
}) {
  const form = useAddCollaboratorForm(onDone);

  return (
    <AdminDialog
      title="Thêm cộng tác viên"
      description="CTV dùng tài khoản app để đăng bài (tính KPI) và tài khoản riêng để vào trang admin, chỉ thấy những trang bạn cho phép."
      onClose={onClose}
      className="max-w-3xl"
    >
      {(close) => (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void form.submit(close);
          }}
          className="mt-5 space-y-6"
        >
          <Step number={1} title="Tài khoản Phố Mình">
            {form.user ? (
              <FoundUserCard user={form.user} onChange={() => form.setUser(null)} />
            ) : (
              <PhoneSearch onFound={form.pickUser} />
            )}
          </Step>
          <Step number={2} title="Đăng nhập trang admin">
            <LoginFields value={form.login} onChange={form.setLogin} />
          </Step>
          <Step number={3} title="Trang được truy cập">
            <PermissionsStep selection={form.selection} />
          </Step>
          <AdminError message={form.error} className="rounded-lg px-4 py-3 text-sm" />
          <AdminDialogFooter>
            <DialogCancelButton />
            <LoadingButton
              loading={form.saving}
              type="submit"
              disabled={!form.ready || form.saving}
              className="bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Tạo cộng tác viên
            </LoadingButton>
          </AdminDialogFooter>
        </form>
      )}
    </AdminDialog>
  );
}

/** 1 bước của hộp thoại: số thứ tự giúp đọc đúng trình tự (tìm người → tạo đăng nhập → cấp quyền). */
function Step({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-label={title}>
      <h3 className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-stone-900">
        <span
          aria-hidden="true"
          className="bg-admin-wine-soft text-admin-wine flex size-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums"
        >
          {number}
        </span>
        {title}
      </h3>
      {children}
    </section>
  );
}

/** Trạng thái hộp thoại: người đã chọn, thông tin đăng nhập, quyền đã tick, gửi + lỗi từ server. */
function useAddCollaboratorForm(onDone: () => void) {
  const [user, setUser] = React.useState<UserLookupResult | null>(null);
  const [login, setLogin] = React.useState<LoginValue>({ name: '', email: '', password: '' });
  const selection = usePermissionSelection(DEFAULT_PERMISSIONS);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const ready =
    user !== null &&
    login.name.trim().length >= 2 &&
    login.email.includes('@') &&
    login.password.length >= 8;

  return {
    user,
    setUser,
    login,
    setLogin,
    selection,
    saving,
    error,
    ready,
    pickUser(found: UserLookupResult) {
      setUser(found);
      // Tên hiển thị gợi ý theo tên trong app — vẫn sửa được.
      if (!login.name.trim())
        setLogin({ ...login, name: displayName(found.realName, found.nickname) });
    },
    async submit(close: (then?: () => void) => void) {
      if (!user || !ready || saving) return;
      setSaving(true);
      const input: CreateCollaboratorInput = {
        userId: user.id,
        ...login,
        permissionKeys: [...selection.selected],
      };
      const failure = await createCollaborator(input);
      setSaving(false);
      if (failure) return setError(failure);
      onDone();
      close();
    },
  };
}

function PermissionsStep({ selection }: { selection: ReturnType<typeof usePermissionSelection> }) {
  const permissions = useAdminResource<PermissionOption[]>('/api/admin/permissions');
  if (permissions.error) return <AdminError message={permissions.error} />;
  if (!permissions.data) return <AdminSkeleton rows={3} compact />;
  return (
    <PermissionGroups
      permissions={permissions.data}
      selected={selection.selected}
      onToggle={selection.toggle}
      onSetMany={selection.setMany}
    />
  );
}
