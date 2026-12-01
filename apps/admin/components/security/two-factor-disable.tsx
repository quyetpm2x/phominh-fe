'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AdminDialog } from '@/components/admin-dialog';
import { AdminError } from '@/components/admin-error';
import { DialogSubmitFooter } from '@/components/dialog-submit-footer';
import { OtpBoxes } from '@/components/otp-boxes';
import { FIELD, FIELD_LABEL } from '@/lib/field-styles';
import { isCompleteOtp } from '@/lib/totp-format';

// Modal tắt xác thực 2 lớp: làm tài khoản kém an toàn nên cảnh báo đỏ, hỏi lại mật khẩu + mã hiện tại, nút đỏ. Tắt xong
// backend thu hồi phiên → nơi gọi đưa admin về đăng nhập lại.
export function TwoFactorDisableDialog(props: {
  saving: boolean;
  error: string | null;
  onDisable: (password: string, code: string) => void;
  onClose: () => void;
}) {
  const [password, setPassword] = React.useState('');
  const [code, setCode] = React.useState('');
  const ready = password !== '' && isCompleteOtp(code);
  return (
    <AdminDialog
      title="Tắt xác thực 2 lớp?"
      description="Tắt rồi, ai có mật khẩu của bạn là đăng nhập được. Nhập lại mật khẩu và mã hiện tại để xác nhận."
      onClose={props.onClose}
      className="max-w-md"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (ready) props.onDisable(password, code);
        }}
      >
        {/* Phần nhập căn giữa; chân hộp thoại để ngoài vì cần trải hết bề ngang. */}
        <div className="mt-5 flex flex-col items-center gap-4">
          <label className={cn(FIELD_LABEL, 'w-full max-w-xs')}>
            Mật khẩu
            <input
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={cn(FIELD, 'mt-1.5 font-normal')}
            />
          </label>
          <OtpBoxes
            value={code}
            onChange={setCode}
            label="Mã 6 số hiện tại"
            showLabel
            invalid={Boolean(props.error)}
            disabled={props.saving}
          />
        </div>
        {props.error ? (
          <div className="mt-4">
            <AdminError message={props.error} />
          </div>
        ) : null}
        <DialogSubmitFooter
          submitLabel="Tắt xác thực 2 lớp"
          loading={props.saving}
          cancelLabel="Giữ xác thực 2 lớp"
          disabled={!ready}
          danger
        />
      </form>
    </AdminDialog>
  );
}
