'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { LoadingButton } from '@/components/admin-loading';
import { lookupByPhone, type UserLookupResult } from '@/hooks/useCollaboratorActions';
import { FIELD, FIELD_HINT } from '@/lib/field-styles';
import { displayName } from '@/lib/post-detail-labels';

// Bước 1 của hộp thoại Thêm CTV: tìm tài khoản app theo SĐT (người đó phải tự đăng ký Phố Mình trước). Lỗi tra cứu
// hiện ngay dưới ô. Không dùng <form> riêng (đang nằm trong form của hộp thoại) — Enter trong ô gọi tìm.
export function PhoneSearch({ onFound }: { onFound: (user: UserLookupResult) => void }) {
  const id = React.useId();
  const [phone, setPhone] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [searching, setSearching] = React.useState(false);

  const search = async () => {
    if (!phone.trim() || searching) return;
    setSearching(true);
    const result = await lookupByPhone(phone);
    setSearching(false);
    if (result.user) onFound(result.user);
    else setError(result.error);
  };

  return (
    <div>
      <label htmlFor={id} className="sr-only">
        SĐT tài khoản Phố Mình
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="off"
          autoFocus
          value={phone}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-hint`}
          onChange={(event) => {
            setPhone(event.target.value);
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            void search();
          }}
          placeholder="SĐT đã đăng ký, vd 0901 234 567"
          className={cn(FIELD, 'min-w-0 flex-1 tabular-nums')}
        />
        <LoadingButton
          loading={searching}
          type="button"
          onClick={() => void search()}
          disabled={!phone.trim() || searching}
          className="border-input shrink-0 rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Tìm
        </LoadingButton>
      </div>
      <p
        id={`${id}-hint`}
        className={cn('mt-1.5', error ? 'text-admin-red-text text-sm' : FIELD_HINT)}
      >
        {error ??
          'Người này phải tự đăng ký Phố Mình bằng SĐT trước — KPI tính theo tài khoản app.'}
      </p>
    </div>
  );
}

/** Tài khoản app đã chọn, kèm nút Đổi để tìm người khác. */
export function FoundUserCard({
  user,
  onChange,
}: {
  user: UserLookupResult;
  onChange: () => void;
}) {
  const name = displayName(user.realName, user.nickname);
  return (
    <div className="flex items-center gap-3 rounded-lg border border-stone-200 bg-white px-4 py-3">
      <span
        aria-hidden="true"
        className="bg-admin-wine-soft text-admin-wine flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
      >
        {name.trim().charAt(0).toUpperCase() || '?'}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-stone-900">{name}</div>
        <div className="text-xs tabular-nums text-stone-600">{user.phoneNumber}</div>
      </div>
      <button
        type="button"
        onClick={onChange}
        className="text-primary rounded-lg px-2 py-1.5 text-sm font-semibold hover:underline"
      >
        Đổi
      </button>
    </div>
  );
}
