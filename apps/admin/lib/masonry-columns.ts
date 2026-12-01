/**
 * Chia danh sách vào `count` cột theo kiểu xoay vòng (1 → cột 1, 2 → cột 2, …): đọc ngang từng hàng vẫn đúng thứ tự,
 * mỗi cột tự xếp liền nhau nên không có khoảng trống chờ thẻ cao nhất cùng hàng.
 */
export function masonryColumns<T>(items: readonly T[], count: number): T[][] {
  const columns: T[][] = Array.from({ length: Math.max(1, Math.floor(count)) }, () => []);
  items.forEach((item, index) => columns[index % columns.length]!.push(item));
  return columns;
}
