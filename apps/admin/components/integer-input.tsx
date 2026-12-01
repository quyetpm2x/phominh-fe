'use client';

import * as React from 'react';

import { formatIntegerInput } from '@/lib/config-number';

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: string;
  onChange: (text: string) => void;
};

// Chèn dấu chấm hàng nghìn khi gõ mà vẫn giữ vị trí con trỏ.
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
