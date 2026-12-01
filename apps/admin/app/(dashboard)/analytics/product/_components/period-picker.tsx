'use client';

import { cn } from '@pho-minh/ui';

import { TabIndicator } from '@/components/tab-indicator';

// Chọn kỳ cho 1 khối (góc phải tiêu đề), nền trắng trượt theo lựa chọn. Tiền thưởng thêm lựa chọn "Tất cả".
export function PeriodPicker<T extends string | number | null>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="relative flex shrink-0 gap-0.5 rounded-lg border border-stone-200 bg-stone-50 p-0.5"
    >
      <TabIndicator variant="pill" />
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'relative rounded-md px-2.5 py-1 text-xs',
            option.value === value
              ? 'bg-white font-semibold text-stone-900 shadow-sm'
              : 'text-stone-600 hover:text-stone-900',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export const dayOptions = <T extends number>(days: readonly T[]) =>
  days.map((value) => ({ value, label: `${value} ngày` }));
