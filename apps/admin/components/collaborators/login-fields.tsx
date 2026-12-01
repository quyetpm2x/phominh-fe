'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';
import { generateTempPassword } from '@/lib/temp-password';

export interface LoginValue {
  name: string;
  email: string;
  password: string;
}

// Bước 2: thông tin đăng nhập trang admin của CTV. Mật khẩu tạm có nút tạo ngẫu nhiên + hiện / ẩn để chép gửi cho CTV.
export function LoginFields({
  value,
  onChange,
}: {
  value: LoginValue;
  onChange: (next: LoginValue) => void;
}) {
  const set = (field: keyof LoginValue) => (event: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [field]: event.target.value });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className={FIELD_LABEL}>
        Tên hiển thị
        <input
          value={value.name}
          onChange={set('name')}
          autoComplete="off"
          className={cn(FIELD, 'mt-1.5 font-normal')}
        />
      </label>
      <label className={FIELD_LABEL}>
        Email đăng nhập
        <input
          type="email"
          value={value.email}
          onChange={set('email')}
          placeholder="ctv.ten@phominh.vn"
          autoComplete="off"
          className={cn(FIELD, 'mt-1.5 font-normal')}
        />
      </label>
      <div className="sm:col-span-2">
        <PasswordField
          id="ctv-password"
          label="Mật khẩu tạm"
          hint="Tối thiểu 8 ký tự. Gửi email + mật khẩu này cho CTV; họ tự đổi mật khẩu sau lần đăng nhập đầu."
          value={value.password}
          onChange={(password) => onChange({ ...value, password })}
        />
      </div>
    </div>
  );
}

/** Ô mật khẩu tạm: hiện / ẩn + tạo ngẫu nhiên (dùng cả khi thêm CTV lẫn khi đổi mật khẩu cho CTV). */
export function PasswordField({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [showPassword, setShowPassword] = React.useState(false);
  return (
    <div>
      <label htmlFor={id} className={FIELD_LABEL}>
        {label}
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="new-password"
          aria-describedby={`${id}-hint`}
          className={cn(FIELD, 'min-w-0 flex-1 font-mono')}
        />
        <button
          type="button"
          onClick={() => setShowPassword((on) => !on)}
          className="shrink-0 rounded-lg px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
        >
          {showPassword ? 'Ẩn' : 'Hiện'}
        </button>
        <button
          type="button"
          onClick={() => {
            onChange(generateTempPassword());
            setShowPassword(true);
          }}
          className="border-input shrink-0 rounded-lg border bg-white px-3 py-2.5 text-sm font-semibold text-stone-900 hover:bg-stone-50"
        >
          Tạo ngẫu nhiên
        </button>
      </div>
      <p id={`${id}-hint`} className={cn(FIELD_HINT, 'mt-1.5')}>
        {hint}
      </p>
    </div>
  );
}
