// Backend chỉ tìm khi gõ từ 2 ký tự (MIN_SEARCH_LENGTH) vì 1 ký tự khớp gần như mọi người.

export const MIN_SEARCH_LENGTH = 2;

/** Chưa đủ ký tự thì kết quả luôn rỗng, nên nhắc gõ thêm thay vì báo "không ai khớp". */
export function searchTooShort(query: string): boolean {
  const text = query.trim();
  return text.length > 0 && text.length < MIN_SEARCH_LENGTH;
}

export const SEARCH_TOO_SHORT_TEXT = `Gõ ít nhất ${MIN_SEARCH_LENGTH} ký tự (tên hoặc số điện thoại) để tìm.`;
