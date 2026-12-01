'use client';

import * as React from 'react';

import { AdminDialog } from '@/components/admin-dialog';
import { AdminError } from '@/components/admin-error';
import { DialogSubmitFooter } from '@/components/dialog-submit-footer';
import { OtpBoxes } from '@/components/otp-boxes';
import { TotpQr } from '@/components/security/totp-qr';
import { groupSecret, isCompleteOtp } from '@/lib/totp-format';

// Modal cài xác thực 2 lớp, mọi thứ căn giữa theo 1 trục: quét QR (hoặc mở phần nhập khoá tay) → nhập mã đang hiện →
// Bật. Bật xong backend thu hồi phiên → nơi gọi đưa admin về đăng nhập lại.
export function TwoFactorSetupDialog(props: {
  secret: string;
  uri: string;
  saving: boolean;
  error: string | null;
  onEnable: (code: string) => void;
  onClose: () => void;
}) {
  const [code, setCode] = React.useState('');
  return (
    <AdminDialog
      title="Bật xác thực 2 lớp"
      description="Mở app xác thực trên điện thoại (Google Authenticator, Microsoft Authenticator, Authy, 1Password…) rồi làm 2 bước dưới."
      onClose={props.onClose}
      className="max-w-md"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (isCompleteOtp(code)) props.onEnable(code);
        }}
      >
        <div className="mt-5 flex flex-col items-center gap-3 text-center">
          <StepLabel n={1}>Quét mã QR bằng app</StepLabel>
          <TotpQr uri={props.uri} label="Mã QR để thêm tài khoản admin Phố Mình vào app xác thực" />
          <ManualKey secret={props.secret} />
        </div>
        <div className="mt-6 flex flex-col items-center gap-2 border-t border-stone-200 pt-5 text-center">
          <StepLabel n={2}>Nhập mã đang hiện trong app</StepLabel>
          <OtpBoxes
            value={code}
            onChange={setCode}
            onComplete={props.onEnable}
            label="Mã 6 số trong app xác thực"
            invalid={Boolean(props.error)}
            disabled={props.saving}
          />
          <p className="text-xs text-stone-600">
            Bật xong bạn sẽ được đăng xuất và đăng nhập lại kèm mã.
          </p>
        </div>
        {props.error ? (
          <div className="mt-4">
            <AdminError message={props.error} />
          </div>
        ) : null}
        <DialogSubmitFooter
          submitLabel="Bật xác thực 2 lớp"
          loading={props.saving}
          disabled={!isCompleteOtp(code)}
        />
      </form>
    </AdminDialog>
  );
}

function StepLabel({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-sm font-semibold text-stone-900">
      <span
        aria-hidden="true"
        className="bg-primary-soft-100 text-primary grid size-6 place-items-center rounded-full text-xs"
      >
        {n}
      </span>
      <span className="sr-only">Bước {n}: </span>
      {children}
    </p>
  );
}

// Không quét được: thu gọn sẵn, bấm mới hiện khoá (nhóm 4 ký tự cho dễ đọc) + nút sao chép khoá gốc.
function ManualKey({ secret }: { secret: string }) {
  const [copied, setCopied] = React.useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <details className="w-full text-sm">
      <summary className="text-primary cursor-pointer font-semibold hover:underline">
        Không quét được? Nhập khoá thủ công
      </summary>
      <code className="bg-stone-25 mx-auto mt-2 block max-w-xs select-all break-words rounded-lg border border-stone-200 px-3 py-2 font-mono text-sm tracking-wide text-stone-900">
        {groupSecret(secret)}
      </code>
      <button
        type="button"
        onClick={() => void copy()}
        className="text-primary mt-1 rounded-md px-2 py-1 text-sm font-semibold hover:bg-stone-100"
      >
        {copied ? 'Đã sao chép' : 'Sao chép khoá'}
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Đã sao chép khoá' : ''}
      </span>
    </details>
  );
}
