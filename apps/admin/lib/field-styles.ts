// Style chung cho MỌI ô nhập của admin — <input>, <textarea> và nút của AdminSelect — để 3 loại trông như một.
// Chuỗi class thuần (không import @pho-minh/ui) để các file test chạy bằng node --test vẫn nạp được component dùng nó.
// Muốn đổi độ rộng thì ghép bằng cn(FIELD, 'w-24') — cn dùng tailwind-merge nên lớp sau thắng.

/** Viền + trạng thái của ô, không kèm cỡ — AdminSelect tự ghép cỡ. */
export const FIELD_BASE = [
  'border-input block w-full border bg-white text-stone-900 placeholder:text-stone-600',
  'hover:border-stone-700',
  // Đang nhập / đang mở danh sách: viền màu chính (rượu vang) + quầng hồng nhạt (thay vòng outline mặc định cho ô nhập).
  'focus:border-primary focus:ring-primary-soft-200 focus:outline-none focus:ring-2',
  'disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-600',
  'aria-[invalid=true]:border-admin-red',
].join(' ');

/** Cỡ: `md` cho form (16px trên điện thoại để iOS không tự phóng to), `sm` cho ô nhỏ trong bảng / thanh lọc. */
export const FIELD_SIZE = {
  md: 'rounded-lg px-3 py-2.5 text-base sm:text-sm',
  sm: 'rounded-md px-2.5 py-1.5 text-xs',
} as const;

export const FIELD = `${FIELD_BASE} ${FIELD_SIZE.md}`;
export const FIELD_SM = `${FIELD_BASE} ${FIELD_SIZE.sm}`;

/** Nhãn đặt trên ô (ô nằm trong <label> thì thêm mt-1.5 cho ô). */
export const FIELD_LABEL = 'block text-sm font-semibold text-stone-900';
/** Dòng gợi ý dưới nhãn. */
export const FIELD_HINT = 'block text-xs font-normal text-stone-600';
