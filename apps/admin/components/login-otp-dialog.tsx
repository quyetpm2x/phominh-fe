'use client';

import * as React from 'react';

import { AdminDialog } from '@/components/admin-dialog';
import { DialogSubmitFooter } from '@/components/dialog-submit-footer';
import { OtpBoxes } from '@/components/otp-boxes';
import { isCompleteOtp } from '@/lib/totp-format';

// Bước 2 của đăng nhập khi tài khoản đã bật xác thực 2 lớp: modal 6 ô mã, đủ 6 số tự gửi. Sai mã thì báo ngay trong
// modal, xoá các ô và đưa con trỏ về ô đầu để nhập lại (mã đổi mỗi 30 giây).
export function LoginOtpDialog(props: {
  email: string;
  loading: boolean;
  error: string | null;
  onSubmit: (code: string) => void;
  onClose: () => void;
}) {
  const [code, setCode] = React.useState('');
  const { error } = props;
  // Server báo sai mã → xoá các ô và dựng lại OtpBoxes (key mới) để autoFocus đưa con trỏ về ô đầu.
  const [attempt, setAttempt] = React.useState(0);
  React.useEffect(() => {
    if (!error) return;
    setCode('');
    setAttempt((n) => n + 1);
  }, [error]);
  return (
    <AdminDialog
      title="Nhập mã xác thực 2 lớp"
      description={
        <>
          Mở app xác thực trên điện thoại và nhập mã 6 số của{' '}
          <strong className="break-all">{props.email}</strong>.
        </>
      }
      onClose={props.onClose}
      className="max-w-md"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (isCompleteOtp(code)) props.onSubmit(code);
        }}
      >
        <div className="mt-6">
          <OtpBoxes
            key={attempt}
            value={code}
            onChange={setCode}
            onComplete={props.onSubmit}
            label="Mã xác thực 2 lớp"
            autoFocus
            invalid={Boolean(error)}
            disabled={props.loading}
          />
        </div>
        <OtpStatus error={error} loading={props.loading} />
        <DialogSubmitFooter
          submitLabel="Xác nhận"
          loading={props.loading}
          cancelLabel="Quay lại"
          disabled={!isCompleteOtp(code)}
        />
      </form>
    </AdminDialog>
  );
}

function OtpStatus({ error, loading }: { error: string | null; loading: boolean }) {
  return (
    <p
      role={error ? 'alert' : 'status'}
      className={
        error
          ? 'text-admin-red-text mt-3 min-h-5 text-center text-sm font-semibold'
          : 'mt-3 min-h-5 text-center text-sm text-stone-600'
      }
    >
      {error ?? (loading ? 'Đang kiểm tra mã…' : 'Mã đổi mỗi 30 giây.')}
    </p>
  );
}
