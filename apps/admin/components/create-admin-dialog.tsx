'use client';

import * as React from 'react';

import { AdminDialog, AdminDialogFooter, DialogCancelButton } from '@/components/admin-dialog';
import { AdminError } from '@/components/admin-error';
import { LoadingButton } from '@/components/admin-loading';
import { PermissionGroups, usePermissionSelection } from '@/components/permission-groups';
import type { PermissionOption } from '@/hooks/useAdminAccounts';
import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';

interface LoginInput {
  name: string;
  email: string;
  password: string;
}

const INPUT_CLASS = `${FIELD} mt-1.5 font-normal`;

// Hộp thoại tạo tài khoản admin mới (tai-lieu-chuc-nang.md #111): thông tin đăng nhập ở trên, quyền theo nhóm ở dưới,
// nút Tạo luôn nằm ở chân hộp thoại. Lỗi từ server hiện ngay trong hộp thoại (không bị che phía sau).
export function CreateAdminDialog({
  permissions,
  creating,
  error,
  onSubmit,
  onClose,
}: {
  permissions: PermissionOption[];
  creating: boolean;
  error: string | null;
  /** Trả về true khi tạo xong — hộp thoại tự đóng (có hiệu ứng); false thì giữ nguyên để sửa. */
  onSubmit: (input: LoginInput & { permissionKeys: string[] }) => Promise<boolean>;
  onClose: () => void;
}) {
  const [login, setLogin] = React.useState<LoginInput>({ name: '', email: '', password: '' });
  const { selected, toggle, setMany } = usePermissionSelection();

  return (
    <AdminDialog
      title="Thêm admin"
      description="Tài khoản mới đăng nhập bằng email và mật khẩu tạm bên dưới, chỉ làm được những việc bạn tick."
      onClose={onClose}
      className="max-w-3xl"
    >
      {(close) => (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit({ ...login, permissionKeys: [...selected] }).then((ok) => ok && close());
          }}
          className="mt-4"
        >
          <AdminError message={error} className="mb-3 text-sm" />
          <LoginFields value={login} onChange={setLogin} />
          <div className="mt-5">
            <PermissionGroups
              permissions={permissions}
              selected={selected}
              onToggle={toggle}
              onSetMany={setMany}
            />
          </div>
          <AdminDialogFooter>
            <DialogCancelButton />
            <LoadingButton
              loading={creating}
              type="submit"
              disabled={creating}
              className="bg-primary rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {creating ? 'Đang tạo…' : 'Tạo tài khoản'}
            </LoadingButton>
          </AdminDialogFooter>
        </form>
      )}
    </AdminDialog>
  );
}

function LoginFields({
  value,
  onChange,
}: {
  value: LoginInput;
  onChange: (next: LoginInput) => void;
}) {
  const set = (field: keyof LoginInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [field]: e.target.value });
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <label className={FIELD_LABEL}>
        Họ tên
        <input
          value={value.name}
          onChange={set('name')}
          autoComplete="off"
          autoFocus
          required
          className={INPUT_CLASS}
        />
      </label>
      <label className={FIELD_LABEL}>
        Email đăng nhập
        <input
          value={value.email}
          onChange={set('email')}
          placeholder="ten@phominh.vn"
          type="email"
          autoComplete="off"
          required
          className={INPUT_CLASS}
        />
      </label>
      <label className={FIELD_LABEL}>
        Mật khẩu tạm
        <input
          value={value.password}
          onChange={set('password')}
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          aria-describedby="create-admin-password-hint"
          className={INPUT_CLASS}
        />
        <span id="create-admin-password-hint" className={`${FIELD_HINT} mt-1`}>
          Tối thiểu 8 ký tự
        </span>
      </label>
    </div>
  );
}
