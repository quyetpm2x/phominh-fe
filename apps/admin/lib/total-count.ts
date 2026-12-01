// Tổng của danh sách phân trang số khi backend không đếm đủ (capped-count.util): exact = đếm đủ; estimate = ước lượng
// thống kê (không lọc, bảng lớn); atLeast = còn nhiều hơn `total` (đếm dừng ở trần 10.000). Thuần — test bằng node --test.

export type TotalKind = 'exact' | 'estimate' | 'atLeast';

/** Phần số của tổng: "1.234" · "khoảng 12.000" · "khoảng 1,2 triệu" · "hơn 10.000". Thiếu kind → coi như đếm đủ. */
export function countLabel(total: number, kind?: TotalKind | null): string {
  if (kind === 'atLeast') return `hơn ${total.toLocaleString('vi-VN')}`;
  if (kind === 'estimate') {
    if (total >= 1_000_000) {
      return `khoảng ${(Math.round(total / 100_000) / 10).toLocaleString('vi-VN')} triệu`;
    }
    return `khoảng ${(Math.round(total / 1000) * 1000).toLocaleString('vi-VN')}`;
  }
  return total.toLocaleString('vi-VN');
}
