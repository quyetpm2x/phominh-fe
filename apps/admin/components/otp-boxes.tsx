'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { FIELD_BASE, FIELD_LABEL } from '@/lib/field-styles';
import { eraseOtp, fillOtp, isCompleteOtp, OTP_LENGTH } from '@/lib/totp-format';

const BOX = cn(
  FIELD_BASE,
  'h-14 w-11 rounded-lg p-0 text-center text-2xl font-semibold tabular-nums sm:w-12',
);

// 6 ô nhập mã OTP: gõ là nhảy ô kế, Backspace lùi, ←/→ di chuyển, dán / trình duyệt tự điền (one-time-code) cả mã thì tự
// tách vào từng ô. Đủ 6 số thì gọi onComplete (nơi gọi tự gửi luôn, khỏi bấm nút). Logic chèn / xoá ở lib/totp-format.
export function OtpBoxes(props: {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  label: string;
  /** Hiện `label` thành chữ phía trên các ô (mặc định chỉ đọc cho trình đọc màn hình). */
  showLabel?: boolean;
  autoFocus?: boolean;
  invalid?: boolean;
  disabled?: boolean;
}) {
  const refs = React.useRef<(HTMLInputElement | null)[]>([]);
  const focus = (index: number) => refs.current[index]?.focus();
  const apply = (next: { value: string; focus: number }) => {
    props.onChange(next.value);
    focus(next.focus);
    if (next.value !== props.value && isCompleteOtp(next.value)) props.onComplete?.(next.value);
  };
  const onKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      apply(eraseOtp(props.value, index));
    } else if (event.key === 'ArrowLeft' && index > 0) focus(index - 1);
    else if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) focus(index + 1);
  };
  return (
    <div>
      {props.showLabel ? (
        <p aria-hidden="true" className={cn(FIELD_LABEL, 'mb-1.5 text-center')}>
          {props.label}
        </p>
      ) : null}
      <div role="group" aria-label={props.label} className="flex justify-center gap-2">
        {Array.from({ length: OTP_LENGTH }, (_, index) => (
          <input
            key={index}
            ref={(el) => {
              refs.current[index] = el;
            }}
            value={props.value[index] ?? ''}
            inputMode="numeric"
            // Chỉ ô đầu nhận gợi ý mã từ trình duyệt — điền vào đó là tách ra đủ 6 ô.
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            autoFocus={props.autoFocus && index === 0}
            disabled={props.disabled}
            aria-label={`Chữ số ${index + 1} trên ${OTP_LENGTH}`}
            aria-invalid={props.invalid || undefined}
            onFocus={(event) => event.target.select()}
            onChange={(event) => apply(fillOtp(props.value, index, event.target.value))}
            onPaste={(event) => {
              event.preventDefault();
              apply(fillOtp(props.value, index, event.clipboardData.getData('text')));
            }}
            onKeyDown={(event) => onKeyDown(index, event)}
            className={BOX}
          />
        ))}
      </div>
    </div>
  );
}
