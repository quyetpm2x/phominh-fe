'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { FIELD } from '@/lib/field-styles';

// Ô tìm dùng chung cho thanh lọc danh sách: icon kính lúp + nút xoá của trình duyệt. `debounce` > 0 → chỉ báo giá trị
// mới sau khi ngừng gõ (gọi API), Enter báo ngay; = 0 → báo theo từng phím (lọc tại chỗ). Giá trị ngoài đổi (Xoá bộ
// lọc, bấm Back) thì ô theo.
export function SearchInput({
  value,
  onSearch,
  label,
  placeholder,
  debounce = 400,
  maxLength = 100,
  className,
}: {
  value: string;
  onSearch: (value: string) => void;
  label: string;
  placeholder: string;
  debounce?: number;
  maxLength?: number;
  className?: string;
}) {
  const [text, setText] = React.useState(value);
  const search = React.useRef(onSearch);
  search.current = onSearch;
  React.useEffect(
    () => setText((current) => (current.trim() === value ? current : value)),
    [value],
  );
  React.useEffect(() => {
    if (debounce === 0 || text.trim() === value) return;
    const timer = window.setTimeout(() => search.current(text.trim()), debounce);
    return () => window.clearTimeout(timer);
  }, [text, value, debounce]);
  return (
    <div role="search" className={cn('relative min-w-56 flex-1', className)}>
      <SearchIcon />
      <input
        type="search"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          if (debounce === 0) onSearch(event.target.value.trim());
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && text.trim() !== value) onSearch(text.trim());
        }}
        aria-label={label}
        maxLength={maxLength}
        placeholder={placeholder}
        className={cn(FIELD, 'h-9 w-full py-1.5 pl-9 text-sm')}
      />
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-500"
    >
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13.5 13.5 3 3" />
    </svg>
  );
}
