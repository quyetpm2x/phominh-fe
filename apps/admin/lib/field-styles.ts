// Chuỗi class thuần, không import @pho-minh/ui, để test chạy bằng node --test vẫn nạp được component dùng nó.
// Đổi độ rộng bằng cn(FIELD, 'w-24'): tailwind-merge cho lớp sau thắng.

/** Không kèm cỡ vì AdminSelect tự ghép cỡ. */
export const FIELD_BASE = [
  'border-input block w-full border bg-white text-stone-900 placeholder:text-stone-600',
  'hover:border-stone-700',
  'focus:border-primary focus:ring-primary-soft-200 focus:outline-none focus:ring-2',
  'disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-600',
  'aria-[invalid=true]:border-admin-red',
].join(' ');

/** `md` cho form (16px để iOS không tự phóng to khi focus), `sm` cho ô nhỏ trong bảng và thanh lọc. */
export const FIELD_SIZE = {
  md: 'rounded-lg px-3 py-2.5 text-base sm:text-sm',
  sm: 'rounded-md px-2.5 py-1.5 text-xs',
} as const;

export const FIELD = `${FIELD_BASE} ${FIELD_SIZE.md}`;
export const FIELD_SM = `${FIELD_BASE} ${FIELD_SIZE.sm}`;

/** Ô nằm trong <label> thì thêm mt-1.5 cho ô. */
export const FIELD_LABEL = 'block text-sm font-semibold text-stone-900';
export const FIELD_HINT = 'block text-xs font-normal text-stone-600';
