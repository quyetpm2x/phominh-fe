/**
 * Chia xoay vòng vào `count` cột: đọc ngang vẫn đúng thứ tự, mỗi cột xếp liền nên không có
 * khoảng trống chờ thẻ cao nhất cùng hàng.
 */
export function masonryColumns<T>(items: readonly T[], count: number): T[][] {
  const columns: T[][] = Array.from({ length: Math.max(1, Math.floor(count)) }, () => []);
  items.forEach((item, index) => columns[index % columns.length]!.push(item));
  return columns;
}
