'use client';

import * as React from 'react';

import { AdminDialog, DialogCancelButton } from '@/components/admin-dialog';
import { AdminError } from '@/components/admin-error';
import { LoadingButton } from '@/components/admin-loading';
import { useForceRelogin } from '@/hooks/useForceRelogin';
import { changeAdminPassword } from '@/lib/adminApi';
import { FIELD, FIELD_LABEL } from '@/lib/field-styles';

const INPUT_CLASS = `${FIELD} mt-1.5 font-normal`;

// Đổi mật khẩu của chính admin đang đăng nhập — tách khỏi admin-menu.tsx. Đổi xong backend thu hồi
// phiên hiện tại nên phải đăng nhập lại (useForceRelogin).
export function ChangePasswordDialog({ onClose }: { onClose: () => void }) {
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const { error, saving, submit } = useChangePassword(onClose);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submit(currentPassword, newPassword, confirmPassword);
  };

  return (
    <AdminDialog
      title="Đổi mật khẩu"
      description="Đổi xong bạn sẽ phải đăng nhập lại."
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="mt-4">
        <AdminError message={error} className="mb-3 rounded-lg px-3 py-2 text-xs" />
        <div className="flex flex-col gap-3">
          <PasswordField
            label="Mật khẩu hiện tại"
            autoComplete="current-password"
            value={currentPassword}
            onChange={setCurrentPassword}
          />
          <PasswordField
            label="Mật khẩu mới (tối thiểu 8 ký tự)"
            autoComplete="new-password"
            value={newPassword}
            onChange={setNewPassword}
          />
          <PasswordField
            label="Nhập lại mật khẩu mới"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={setConfirmPassword}
          />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <DialogCancelButton className="border-border rounded-md border bg-white px-3.5 py-2 text-xs font-medium" />
          <LoadingButton
            loading={saving}
            type="submit"
            disabled={saving}
            className="bg-primary rounded-md px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            {saving ? 'Đang lưu…' : 'Đổi mật khẩu'}
          </LoadingButton>
        </div>
      </form>
    </AdminDialog>
  );
}

function useChangePassword(onClose: () => void) {
  const relogin = useForceRelogin();
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  async function submit(currentPassword: string, newPassword: string, confirmPassword: string) {
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu mới nhập lại không khớp. Nhập lại cho giống ô phía trên.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await changeAdminPassword(currentPassword, newPassword);
      onClose();
      await relogin('Đã đổi mật khẩu.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chưa đổi được mật khẩu. Thử lại sau.');
    } finally {
      setSaving(false);
    }
  }
  return { error, saving, submit };
}

function PasswordField({
  label,
  autoComplete,
  value,
  onChange,
}: {
  label: string;
  autoComplete: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className={FIELD_LABEL}>
      {label}
      <input
        type="password"
        required
        minLength={autoComplete === 'new-password' ? 8 : undefined}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={INPUT_CLASS}
      />
    </label>
  );
}
