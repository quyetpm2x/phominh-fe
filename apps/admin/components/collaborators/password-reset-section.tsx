'use client';

import * as React from 'react';

import { PasswordField } from './login-fields';

import { AdminError } from '@/components/admin-error';
import { LoadingButton } from '@/components/admin-loading';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { resetAdminPassword } from '@/hooks/useCollaboratorActions';

const MIN_LENGTH = 8;

// Đổi mật khẩu cho tài khoản admin của CTV (quên mật khẩu / lộ mật khẩu). Cần quyền quản lý tài khoản admin; server còn
// chặn tài khoản có quyền người đổi không có. Đổi xong CTV bị đăng xuất mọi nơi; 2FA (nếu có) giữ nguyên.
export function PasswordResetSection({ adminId, name }: { adminId: string; name: string }) {
  const { can } = useAdminPermissions();
  const { password, setPassword, saving, error, done, submit } = usePasswordReset(adminId);

  if (!can('manage_admins')) {
    return (
      <p className="text-sm text-stone-600">
        Cần quyền “Quản lý tài khoản admin” để đổi mật khẩu cho cộng tác viên.
      </p>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      className="space-y-3"
    >
      <PasswordField
        id={`reset-password-${adminId}`}
        label="Mật khẩu mới"
        hint={`Tối thiểu ${MIN_LENGTH} ký tự. ${name} bị đăng xuất khỏi mọi phiên đang mở và đăng nhập lại bằng mật khẩu này.`}
        value={password}
        onChange={setPassword}
      />
      <AdminError message={error} className="rounded-lg px-4 py-3 text-sm" />
      {done ? (
        <p
          role="status"
          className="bg-admin-green-soft text-admin-green rounded-lg px-4 py-3 text-sm"
        >
          Đã đổi mật khẩu. Gửi mật khẩu mới cho {name}:{' '}
          <span className="font-mono font-semibold">{done}</span>
        </p>
      ) : null}
      <LoadingButton
        loading={saving}
        type="submit"
        disabled={password.length < MIN_LENGTH || saving}
        className="bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        Đổi mật khẩu
      </LoadingButton>
    </form>
  );
}

/** Mật khẩu đang gõ + gửi; `done` = mật khẩu vừa đặt thành công (hiện lại để chép gửi CTV), gõ tiếp thì ẩn đi. */
function usePasswordReset(adminId: string) {
  const [password, setValue] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState<string | null>(null);
  const setPassword = (value: string) => {
    setValue(value);
    setDone(null);
  };
  const submit = async () => {
    setSaving(true);
    setError(null);
    const failure = await resetAdminPassword(adminId, password);
    setSaving(false);
    if (failure) return setError(failure);
    setDone(password);
    setValue('');
  };
  return { password, setPassword, saving, error, done, submit };
}
