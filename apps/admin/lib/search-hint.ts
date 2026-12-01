// Ô tìm tên / SĐT (C1, C5, F2): backend chỉ tìm khi gõ từ 2 ký tự (1 ký tự khớp gần như mọi người — admin-user-search.util
// MIN_SEARCH_LENGTH). Thuần — test bằng node --test.

export const MIN_SEARCH_LENGTH = 2;

/** Đã gõ nhưng chưa đủ ký tự → kết quả luôn rỗng, nên nhắc gõ thêm thay vì báo "không ai khớp". */
export function searchTooShort(query: string): boolean {
  const text = query.trim();
  return text.length > 0 && text.length < MIN_SEARCH_LENGTH;
}

export const SEARCH_TOO_SHORT_TEXT = `Gõ ít nhất ${MIN_SEARCH_LENGTH} ký tự (tên hoặc số điện thoại) để tìm.`;
