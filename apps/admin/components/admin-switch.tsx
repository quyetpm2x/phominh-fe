'use client';

import { cn } from '@pho-minh/ui';

// Công tắc bật/tắt dùng chung (role="switch" — trình đọc màn hình đọc "bật"/"tắt"). Chỉ đổi trạng thái qua onChange: nơi
// gọi tự hỏi xác nhận / gọi API rồi mới đổi `checked`.
export function AdminSwitch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  /** Tên đọc cho trình đọc màn hình, VD "Cho phép đăng bài". */
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-7 w-12 flex-none items-center rounded-full border transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'border-primary bg-primary' : 'border-stone-500 bg-stone-300',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out',
          checked ? 'translate-x-6' : 'translate-x-1',
        )}
      />
    </button>
  );
}
