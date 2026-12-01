// Từ khoá tìm (SĐT dạng bất kỳ hoặc mã tài khoản) có trỏ đúng người đang hiển thị không — trùng thì khỏi gọi lại API.
// Không import gì để node --test nạp trực tiếp được.

/** "0969 534 672", "+84969534672", "84969534672" → "0969534672"; không phải SĐT → null. */
export function localPhoneDigits(text: string): string | null {
  const digits = text.replace(/[\s.\-()]/g, '').replace(/^\+?84/, '0');
  return /^0\d{9}$/.test(digits) ? digits : null;
}

export function queryMatchesUser(
  query: string,
  user: { id: string; phoneNumber: string },
): boolean {
  const trimmed = query.trim();
  if (!trimmed) return false;
  if (trimmed.toLowerCase() === user.id.toLowerCase()) return true;
  const phone = localPhoneDigits(trimmed);
  return phone !== null && phone === localPhoneDigits(user.phoneNumber);
}
