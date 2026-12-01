// Mật khẩu tạm cho tài khoản admin mới (CTV): 12 ký tự, bỏ ký tự dễ nhầm khi đọc / gõ lại (0/O, 1/l/I).
// Thuần, không import gì — test chạy thẳng bằng node --test.
const ALPHABET = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const TEMP_PASSWORD_LENGTH = 12;

/** `random` mặc định là crypto.getRandomValues (an toàn); truyền vào để test. */
export function generateTempPassword(
  random: (bytes: Uint32Array) => Uint32Array = (bytes) => crypto.getRandomValues(bytes),
): string {
  const values = random(new Uint32Array(TEMP_PASSWORD_LENGTH));
  return Array.from(values, (value) => ALPHABET[value % ALPHABET.length]).join('');
}
