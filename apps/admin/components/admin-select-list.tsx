'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import type { AdminSelectOption, AdminSelectSize } from '@/components/admin-select';
import type { useAdminSelect } from '@/hooks/useAdminSelect';

const OPTION: Record<AdminSelectSize, string> = {
  sm: 'px-2 py-1.5 text-xs',
  md: 'px-2.5 py-2 text-sm',
};

// Danh sách thả xuống của AdminSelect (role=listbox). Mở lên trên khi phía dưới không đủ chỗ (useAdminSelect tính).
export function SelectList({
  id,
  optionId,
  options,
  size,
  labelId,
  ariaLabel,
  select,
}: {
  id: string;
  optionId: (index: number) => string;
  options: readonly AdminSelectOption[];
  size: AdminSelectSize;
  labelId?: string;
  ariaLabel?: string;
  select: ReturnType<typeof useAdminSelect>;
}) {
  return (
    <ul
      id={id}
      role="listbox"
      aria-labelledby={labelId}
      aria-label={labelId ? undefined : ariaLabel}
      className={cn(
        'admin-select-pop absolute left-0 right-0 z-40 max-h-72 overflow-auto rounded-lg border border-stone-200 bg-white p-1 shadow-lg',
        select.above ? 'bottom-full mb-1.5 origin-bottom' : 'top-full mt-1.5 origin-top',
      )}
    >
      {options.map((option, index) => (
        <OptionRow
          key={option.value}
          id={optionId(index)}
          option={option}
          size={size}
          active={index === select.active}
          selected={index === select.selected}
          onHover={() => !option.disabled && select.setActive(index)}
          onChoose={() => select.choose(index)}
        />
      ))}
    </ul>
  );
}

function OptionRow(props: {
  id: string;
  option: AdminSelectOption;
  size: AdminSelectSize;
  active: boolean;
  selected: boolean;
  onHover: () => void;
  onChoose: () => void;
}) {
  const { id, option, active, selected } = props;
  const ref = React.useRef<HTMLLIElement>(null);
  // Lựa chọn đang trỏ bằng bàn phím luôn nằm trong vùng nhìn của danh sách.
  React.useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [active]);
  return (
    <li
      ref={ref}
      id={id}
      role="option"
      aria-selected={selected}
      aria-disabled={option.disabled || undefined}
      onPointerMove={props.onHover}
      // Giữ focus ở nút khi bấm (pointerdown mặc định sẽ kéo focus đi).
      onPointerDown={(event) => event.preventDefault()}
      onClick={props.onChoose}
      className={cn(
        'flex cursor-pointer items-center justify-between gap-3 rounded-md',
        OPTION[props.size],
        active && 'bg-primary-soft-100',
        selected ? 'text-primary font-semibold' : 'text-stone-900',
        option.disabled && 'cursor-not-allowed text-stone-600',
      )}
    >
      <span className="min-w-0 break-words">{option.label}</span>
      {selected ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      ) : null}
    </li>
  );
}
