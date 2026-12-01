import { cn } from '@pho-minh/ui';

// `aria-pressed` để trình đọc màn hình biết nút nào đang chọn, không chỉ dựa vào màu nền.
export function FilterChips<T>({
  label,
  value,
  options,
  onChange,
  getKey = String,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  getKey?: (value: T) => string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = getKey(option.value) === getKey(value);
        return (
          <button
            key={getKey(option.value)}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs',
              selected
                ? 'bg-primary font-semibold text-white'
                : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
