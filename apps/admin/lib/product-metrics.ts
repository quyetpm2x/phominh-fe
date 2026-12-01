// G10 (Chỉ số sản phẩm): đường dẫn API của từng khối — bỏ tham số trống để cùng bộ lọc trúng cùng khoá cache.
export function productPath(block: string, params: Record<string, string | number | null>): string {
  const query = new URLSearchParams(
    Object.entries(params).flatMap(([key, value]) =>
      value === null || value === '' ? [] : [[key, String(value)]],
    ),
  ).toString();
  return `/api/admin/analytics/product/${block}${query ? `?${query}` : ''}`;
}
