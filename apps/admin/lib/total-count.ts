// Backend không luôn đếm đủ (capped-count.util): estimate là ước lượng thống kê cho bảng lớn không lọc,
// atLeast là đếm dừng ở trần 10.000.

export type TotalKind = 'exact' | 'estimate' | 'atLeast';

/** Thiếu kind thì coi như đếm đủ. */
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
