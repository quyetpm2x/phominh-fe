'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { SkeletonBlock } from '@/components/admin-loading';
import { SelectList } from '@/components/admin-select-list';
import { useAdminSelect } from '@/hooks/useAdminSelect';
import { FIELD_BASE, FIELD_HINT, FIELD_LABEL, FIELD_SIZE } from '@/lib/field-styles';

export interface AdminSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export type AdminSelectSize = 'sm' | 'md';

interface AdminSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly AdminSelectOption[];
  /** Nhãn hiện phía trên. Không có nhãn hiện thì bắt buộc truyền `ariaLabel`. */
  label?: string;
  /** Dòng gợi ý dưới nhãn, gắn vào nút bằng aria-describedby. */
  hint?: string;
  ariaLabel?: string;
  /** Chữ hiện khi `value` không khớp lựa chọn nào. */
  placeholder?: string;
  size?: AdminSelectSize;
  disabled?: boolean;
  /** Danh sách lựa chọn đang tải → khung xương đúng cỡ ô thay cho nút (giữ nhãn / gợi ý, không nhảy layout). */
  loading?: boolean;
  className?: string;
}

/** Cao đúng bằng nút ở từng cỡ (padding + 1 dòng chữ + viền) để thay vào không xê dịch. */
const SKELETON_HEIGHT: Record<AdminSelectSize, string> = {
  md: 'h-[2.625rem] rounded-lg',
  sm: 'h-[1.875rem] rounded-md',
};

// Ô chọn dùng chung cho mọi màn admin, thay <select> gốc (danh sách gốc của trình duyệt không theo được giao diện admin).
// Theo mẫu "select-only combobox" của WAI-ARIA: nút giữ focus, danh sách là listbox, bàn phím như select gốc + gõ chữ để nhảy.
export function AdminSelect(props: AdminSelectProps) {
  const { label, hint, size = 'md', className } = props;
  const id = React.useId();
  const select = useAdminSelect(props.options, props.value, props.onChange);
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  return (
    <div ref={select.rootRef} className={cn('relative', className)}>
      {label ? (
        <span
          id={labelId}
          onClick={() => select.triggerRef.current?.focus()}
          className={cn(FIELD_LABEL, 'mb-1.5')}
        >
          {label}
        </span>
      ) : null}
      {hint ? (
        <span id={hintId} className={cn(FIELD_HINT, '-mt-1 mb-1.5')}>
          {hint}
        </span>
      ) : null}
      {props.loading ? (
        <SkeletonBlock
          label={`Đang tải ${label ?? props.ariaLabel ?? 'lựa chọn'}`}
          className={cn('block w-full', SKELETON_HEIGHT[size])}
        />
      ) : (
        <SelectTrigger
          {...props}
          id={id}
          size={size}
          select={select}
          labelId={label ? labelId : undefined}
          hintId={hint ? hintId : undefined}
        />
      )}
      {select.open ? (
        <SelectList
          id={`${id}-list`}
          optionId={(index) => `${id}-option-${index}`}
          options={props.options}
          size={size}
          labelId={label ? labelId : undefined}
          ariaLabel={props.ariaLabel}
          select={select}
        />
      ) : null}
    </div>
  );
}

function SelectTrigger(
  props: AdminSelectProps & {
    id: string;
    size: AdminSelectSize;
    select: ReturnType<typeof useAdminSelect>;
    labelId?: string;
    hintId?: string;
  },
) {
  const { id, select, labelId } = props;
  const current = props.options[select.selected];
  const activeId = select.open && select.active >= 0 ? `${id}-option-${select.active}` : undefined;
  return (
    <button
      ref={select.triggerRef}
      id={`${id}-button`}
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={select.open}
      aria-controls={`${id}-list`}
      aria-labelledby={labelId ? `${labelId} ${id}-button` : undefined}
      aria-label={labelId ? undefined : props.ariaLabel}
      aria-describedby={props.hintId}
      aria-activedescendant={activeId}
      disabled={props.disabled}
      onClick={() => (select.open ? select.close() : select.openList())}
      onKeyDown={select.onKeyDown}
      className={cn(
        FIELD_BASE,
        FIELD_SIZE[props.size],
        'flex items-center justify-between gap-2 text-left',
        // Danh sách đang mở thì giữ viền màu chính như lúc ô đang nhập.
        select.open && 'border-primary ring-primary-soft-200 ring-2',
      )}
    >
      <span className={cn('truncate', !current && 'text-stone-600')}>
        {current ? current.label : (props.placeholder ?? 'Chọn…')}
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={cn(
          'size-4 shrink-0 text-stone-600 transition-transform',
          select.open && 'rotate-180',
        )}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 6l4 4 4-4" />
      </svg>
    </button>
  );
}
