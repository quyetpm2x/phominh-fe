'use client';

import * as React from 'react';

import { formatIntegerInput } from '@/lib/config-number';

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: string;
  onChange: (text: string) => void;
};

// Ô số nguyên tự chèn dấu chấm hàng nghìn khi gõ (1200000 → 1.200.000) mà con trỏ không nhảy về cuối.
export function IntegerInput({ value, onChange, ...rest }: Props) {
  const ref = React.useRef<HTMLInputElement>(null);
  const caret = React.useRef<number | null>(null);
  // Đặt lại con trỏ sau khi React đã ghi giá trị mới vào ô.
  React.useLayoutEffect(() => {
    if (caret.current === null || !ref.current) return;
    ref.current.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [value]);
  return (
    <input
      {...rest}
      ref={ref}
      value={value}
      inputMode="numeric"
      autoComplete="off"
      onChange={(event) => {
        const input = event.target;
        const next = formatIntegerInput(input.value, input.selectionStart ?? input.value.length);
        caret.current = next.caret;
        onChange(next.text);
      }}
    />
  );
}
