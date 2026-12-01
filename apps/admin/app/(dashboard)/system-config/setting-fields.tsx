'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { IntegerInput } from '@/components/integer-input';
import { SaveActions } from '@/components/save-actions';
import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';

// Khối dựng trang A5: Section (1 nhóm cấu hình, có id để mục lục nhảy tới) → SettingRow (nhãn + giải thích bên trái,
// ô điều khiển bên phải) → InlineSetting (ô nhập + Lưu/Huỷ chỉ hiện khi đã sửa).

export function SettingRow({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  /** id của ô nhập để bấm nhãn là vào ô. */
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-6">
      <div className="min-w-0">
        <label htmlFor={htmlFor} className={FIELD_LABEL}>
          {label}
        </label>
        {hint ? <div className={cn(FIELD_HINT, 'mt-0.5 text-sm')}>{hint}</div> : null}
      </div>
      {children}
    </div>
  );
}

/** Số cấu hình hiển thị có dấu chấm hàng nghìn — parseConfigInteger đọc lại được dạng này. */
export const formatConfigNumber = (value: number) => value.toLocaleString('vi-VN');

export function InlineSetting(props: {
  label: string;
  hint?: React.ReactNode;
  value: string;
  /** Đơn vị hiện ngay sau ô (người, tin, đ…). */
  suffix?: string;
  numeric?: boolean;
  saving: boolean;
  onSave: (text: string) => void;
}) {
  const [text, setText] = React.useState(props.value);
  React.useEffect(() => setText(props.value), [props.value]);
  const id = React.useId();
  const dirty = text.trim() !== props.value;
  return (
    <SettingRow label={props.label} hint={props.hint} htmlFor={id}>
      {/* Bọc <form> để nhấn Enter trong ô cũng lưu như bấm nút. */}
      <form
        className="flex flex-wrap items-center gap-2 md:justify-end"
        onSubmit={(event) => {
          event.preventDefault();
          if (dirty) props.onSave(text.trim());
        }}
      >
        <div className="flex items-center gap-2">
          {props.numeric ? (
            <IntegerInput
              id={id}
              value={text}
              onChange={setText}
              className={cn(FIELD, 'w-40 text-right tabular-nums')}
            />
          ) : (
            <input
              id={id}
              value={text}
              onChange={(event) => setText(event.target.value)}
              className={cn(FIELD, 'w-40')}
            />
          )}
          {props.suffix ? (
            <span className="w-10 text-sm text-stone-600">{props.suffix}</span>
          ) : null}
        </div>
        {dirty || props.saving ? (
          <SaveActions label="Lưu" saving={props.saving} onCancel={() => setText(props.value)} />
        ) : null}
      </form>
    </SettingRow>
  );
}
