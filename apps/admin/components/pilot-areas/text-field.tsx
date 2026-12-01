'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { FIELD, FIELD_LABEL } from '@/lib/field-styles';

/** Ô nhập 1 dòng của form khu vực: nhãn trên, lỗi dưới (gắn aria-describedby). */
export function TextField(props: {
  label: string;
  /** Nhãn phụ nhỏ (ô con trong 1 nhóm đã có tiêu đề, vd Vĩ độ / Kinh độ dưới "Tâm khu vực"). */
  compactLabel?: boolean;
  value: string;
  error?: string;
  placeholder?: string;
  numeric?: boolean;
  onChange: (value: string) => void;
  onPaste?: (event: React.ClipboardEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
}) {
  const id = React.useId();
  return (
    <div>
      <label
        htmlFor={id}
        className={props.compactLabel ? 'block text-xs font-medium text-stone-700' : FIELD_LABEL}
      >
        {props.label}
      </label>
      <input
        id={id}
        value={props.value}
        placeholder={props.placeholder}
        inputMode={props.numeric ? 'decimal' : undefined}
        aria-invalid={props.error ? true : undefined}
        aria-describedby={props.error ? `${id}-error` : undefined}
        onChange={(event) => props.onChange(event.target.value)}
        onPaste={props.onPaste}
        onBlur={props.onBlur}
        className={cn(
          FIELD,
          props.compactLabel ? 'mt-1' : 'mt-1.5',
          props.numeric && 'tabular-nums',
        )}
      />
      {props.error ? (
        <p id={`${id}-error`} className="text-admin-red-text mt-1 text-xs">
          {props.error}
        </p>
      ) : null}
    </div>
  );
}
