// Hộp lỗi dùng chung. Chữ đỏ đậm (admin-red-text) để đạt 4.5:1 trên nền đỏ nhạt.
// className (nếu truyền) THAY phần khoảng cách/bo góc/cỡ chữ mặc định — không import cn để
// lib/*.test.mjs chạy bằng node --test vẫn nạp được file này.
const DEFAULT_LAYOUT = 'mb-4 rounded-lg px-4 py-3 text-sm';

export function AdminError({ message, className }: { message: string | null; className?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className={`border-admin-red-soft-border bg-admin-red-soft text-admin-red-text border ${className ?? DEFAULT_LAYOUT}`}
    >
      {message}
    </div>
  );
}
