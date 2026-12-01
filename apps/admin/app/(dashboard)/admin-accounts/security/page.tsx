'use client';

import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { ChangePasswordDialog } from '@/components/change-password-dialog';
import { Pill } from '@/components/pill';
import { Section } from '@/components/section-card';
import { TwoFactorDisableDialog } from '@/components/security/two-factor-disable';
import { TwoFactorSetupDialog } from '@/components/security/two-factor-setup';
import { useTotp } from '@/hooks/useTotp';

const ROW = 'flex flex-wrap items-center justify-between gap-3 px-5 py-4';

// A7 — bảo mật tài khoản admin đang đăng nhập. Trang chỉ có 2 khối tóm tắt căn giữa; việc nhiều bước (bật / tắt 2FA, đổi
// mật khẩu) mở trong modal để tập trung và không đẩy bố cục trang.
export default function AdminSecurityPage() {
  const totp = useTotp();
  if (totp.error) return <AdminError message={totp.error} />;
  if (totp.enabled === null) return <AdminSkeleton />;
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <TwoFactorSection totp={totp} />
      <PasswordSection />
    </div>
  );
}

function TwoFactorSection({ totp }: { totp: ReturnType<typeof useTotp> }) {
  const [disabling, setDisabling] = React.useState(false);
  const enabled = totp.enabled === true;
  return (
    <>
      <Section
        id="xac-thuc-2-lop"
        title="Xác thực 2 lớp"
        description="Mỗi lần đăng nhập cần thêm mã 6 số đổi liên tục trong app trên điện thoại, nên lộ mật khẩu cũng không vào được."
        aside={<Pill tone={enabled ? 'ok' : 'warn'}>{enabled ? 'Đang bật' : 'Đang tắt'}</Pill>}
      >
        {/* Lỗi lúc chưa mở modal (vd không tạo được khoá) hiện ở đây; mở modal rồi thì hiện trong modal. */}
        {totp.actionError && !totp.setup && !disabling ? (
          <div className="px-5 pt-4">
            <AdminError message={totp.actionError} />
          </div>
        ) : null}
        {enabled ? (
          <div className={ROW}>
            <p className="text-sm text-stone-700">
              Đăng nhập cần cả mật khẩu và mã trong app xác thực.
            </p>
            <button
              type="button"
              onClick={() => setDisabling(true)}
              className="text-admin-red-text hover:bg-admin-red-soft rounded-lg px-3 py-2.5 text-sm font-semibold"
            >
              Tắt xác thực 2 lớp…
            </button>
          </div>
        ) : (
          <div className={ROW}>
            <p className="text-sm text-stone-700">
              Nên bật cho mọi tài khoản admin. Cài mất khoảng 1 phút.
            </p>
            <LoadingButton
              type="button"
              loading={totp.pending === 'setup'}
              onClick={() => void totp.startSetup()}
              className="bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2.5 text-sm font-semibold text-white"
            >
              Bật xác thực 2 lớp
            </LoadingButton>
          </div>
        )}
        {enabled ? (
          <p className="px-5 py-3 text-sm text-stone-600">
            Mất điện thoại? Liên hệ Owner để được đặt lại xác thực 2 lớp.
          </p>
        ) : null}
      </Section>
      {/* Hộp thoại để ngoài Section: các dòng trong Section ngăn bằng divide-y sẽ kẻ viền lên cả <dialog>. */}
      <TwoFactorDialogs
        totp={totp}
        disabling={disabling}
        onCloseDisable={() => setDisabling(false)}
      />
    </>
  );
}

function TwoFactorDialogs(props: {
  totp: ReturnType<typeof useTotp>;
  disabling: boolean;
  onCloseDisable: () => void;
}) {
  const { totp } = props;
  return (
    <>
      {totp.setup && !totp.enabled ? (
        <TwoFactorSetupDialog
          secret={totp.setup.secret}
          uri={totp.setup.uri}
          saving={totp.pending === 'enable'}
          error={totp.actionError}
          onEnable={(code) => void totp.enable(code)}
          onClose={totp.cancelSetup}
        />
      ) : null}
      {props.disabling ? (
        <TwoFactorDisableDialog
          saving={totp.pending === 'disable'}
          error={totp.actionError}
          onDisable={(password, code) => void totp.disable(password, code)}
          onClose={() => {
            totp.clearError();
            props.onCloseDisable();
          }}
        />
      ) : null}
    </>
  );
}

function PasswordSection() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Section id="mat-khau" title="Mật khẩu" description="Đổi xong bạn sẽ phải đăng nhập lại.">
        <div className={ROW}>
          <p className="text-sm text-stone-700">Nên dùng mật khẩu dài, không trùng với nơi khác.</p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="border-input rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 hover:bg-stone-50"
          >
            Đổi mật khẩu
          </button>
        </div>
      </Section>
      {open ? <ChangePasswordDialog onClose={() => setOpen(false)} /> : null}
    </>
  );
}
