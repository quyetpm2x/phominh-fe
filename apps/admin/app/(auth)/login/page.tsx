'use client';

import * as React from 'react';

import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { LoginOtpDialog } from '@/components/login-otp-dialog';
import { useAdminLogin } from '@/hooks/useAdminLogin';
import { FIELD, FIELD_LABEL } from '@/lib/field-styles';

// Đăng nhập admin — A1 (tài liệu nghiệp vụ). Nối backend thật (POST /api/admin/auth/sessions, AdminService.login — bcrypt +
// JWT ký riêng). Tài khoản đã bật xác thực 2 lớp: bước 2 là modal 6 ô mã (LoginOtpDialog), mã kiểm tra thật ở
// AdminTotpService.assertLoginCode. Luồng + trạng thái ở useAdminLogin.
export default function LoginPage() {
  const login = useAdminLogin();
  if (login.checkingSession)
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center px-6">
        <AdminSkeleton rows={3} />
      </div>
    );
  return (
    <div className="text-foreground flex min-h-screen">
      <LoginBrandPanel />
      <main className="flex min-w-0 flex-1 items-center justify-center px-4 py-10 sm:p-10">
        <LoginForm
          email={login.email}
          password={login.password}
          error={login.error}
          loading={login.loading && !login.needOtp}
          onEmailChange={login.setEmail}
          onPasswordChange={login.setPassword}
          onSubmit={(event) => {
            event.preventDefault();
            void login.attempt();
          }}
        />
        {login.needOtp ? (
          <LoginOtpDialog
            email={login.email}
            loading={login.loading}
            error={login.otpError}
            onSubmit={(code) => void login.attempt(code)}
            onClose={login.closeOtp}
          />
        ) : null}
      </main>
    </div>
  );
}

function LoginBrandPanel() {
  return (
    // Màn hẹp chỉ giữ form; khối giới thiệu chỉ hiện từ lg để không chiếm chỗ của ô nhập.
    <div className="admin-login-brand hidden w-5/12 flex-col px-12 py-11 text-white lg:flex">
      <div className="flex items-center gap-3">
        <div
          aria-hidden="true"
          className="bg-admin-wine-raspberry flex h-9 w-9 items-center justify-center rounded-xl text-lg font-bold"
        >
          P
        </div>
        <div>
          <div className="text-sm font-semibold leading-tight">Phố Mình</div>
          <div className="mt-0.5 font-mono text-xs text-white/80">ADMIN CONSOLE</div>
        </div>
      </div>

      <div className="flex max-w-md flex-1 flex-col justify-center">
        <p className="text-balance text-3xl font-bold leading-tight tracking-tight">
          Khu vực dành cho đội vận hành
        </p>
        <p className="mt-3.5 text-sm leading-relaxed text-white/80">
          Cổng đăng nhập này tách biệt hoàn toàn khỏi luồng OTP của người dùng thường. Tài khoản do
          đội vận hành cấp thủ công, không tự đăng ký.
        </p>
      </div>

      <div className="font-mono text-xs text-white/80">A1 · ADMIN AUTH · v2.5.0</div>
    </div>
  );
}

function LoginForm({
  email,
  password,
  error,
  loading,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: {
  email: string;
  password: string;
  error: string | null;
  loading: boolean;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="w-full max-w-sm">
      <h1 className="text-xl font-bold tracking-tight">Đăng nhập</h1>
      <div className="mt-1.5 text-sm text-stone-600">
        Dùng email nội bộ được cấp cho đội vận hành.
      </div>

      <div className="mt-6 flex flex-col gap-3.5">
        <label className="flex flex-col gap-1.5">
          <span className={FIELD_LABEL}>Email nội bộ</span>
          <input
            type="email"
            name="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="ten@phominh.vn"
            className={FIELD}
          />
        </label>
        <PasswordField value={password} onChange={onPasswordChange} />

        {error ? (
          <p role="alert" className="text-admin-red-text text-sm">
            {error}
          </p>
        ) : null}

        <LoadingButton
          loading={loading}
          type="submit"
          disabled={loading}
          className="bg-primary hover:bg-admin-wine-dark mt-1 flex h-12 items-center justify-center rounded-xl text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </LoadingButton>
      </div>
    </form>
  );
}

function PasswordField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [show, setShow] = React.useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="admin-password" className={FIELD_LABEL}>
        Mật khẩu
      </label>
      {/* Khung bao mang viền + trạng thái focus giống mọi ô nhập (FIELD); ô bên trong tắt vòng focus chung (focus-visible:
          outline-none — `outline-none` thường thua quy tắc focus trong globals.css) để không vẽ khung thứ 2. */}
      <div className="border-input focus-within:border-primary focus-within:ring-primary-soft-200 flex items-center gap-2 rounded-lg border bg-white pl-3 pr-1.5 focus-within:ring-2 hover:border-stone-700">
        <input
          id="admin-password"
          name="password"
          autoComplete="current-password"
          type={show ? 'text' : 'password'}
          required
          minLength={8}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-stone-900 focus-visible:outline-none sm:text-sm"
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="text-primary rounded-md px-2 py-1.5 text-xs font-medium hover:bg-stone-50"
        >
          {show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        </button>
      </div>
    </div>
  );
}
