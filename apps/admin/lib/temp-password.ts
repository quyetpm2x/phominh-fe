// Bỏ ký tự dễ nhầm khi đọc hoặc gõ lại (0/O, 1/l/I).
// Không import gì để node --test nạp trực tiếp được.
const ALPHABET = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const TEMP_PASSWORD_LENGTH = 12;

/** `random` mặc định là crypto.getRandomValues; truyền vào để test. */
export function generateTempPassword(
  random: (bytes: Uint32Array) => Uint32Array = (bytes) => crypto.getRandomValues(bytes),
): string {
  const values = random(new Uint32Array(TEMP_PASSWORD_LENGTH));
  return Array.from(values, (value) => ALPHABET[value % ALPHABET.length]).join('');
}
