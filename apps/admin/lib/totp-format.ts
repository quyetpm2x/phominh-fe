/** Chia nhóm 4 ký tự để đọc, gõ tay ít sai. Chỉ để hiển thị, sao chép dùng khoá gốc. */
export function groupSecret(secret: string): string {
  return (secret.replace(/\s+/g, '').match(/.{1,4}/g) ?? []).join(' ');
}

export const isCompleteOtp = (code: string) => /^\d{6}$/.test(code);

export const OTP_LENGTH = 6;

/**
 * Giá trị luôn liền mạch: gõ vào ô sau chỗ trống thì điền vào chỗ trống đầu tiên.
 * Trả giá trị mới và ô cần focus tiếp.
 */
export function fillOtp(
  value: string,
  index: number,
  text: string,
): { value: string; focus: number } {
  const digits = text.replace(/\D/g, '');
  if (!digits) return { value, focus: index };
  const start = Math.min(index, value.length);
  const next = (value.slice(0, start) + digits + value.slice(start + digits.length)).slice(
    0,
    OTP_LENGTH,
  );
  return { value: next, focus: Math.min(start + digits.length, OTP_LENGTH - 1) };
}

/** Ô có số thì xoá số đó; ô trống thì xoá số ở ô trước và lùi về đó. */
export function eraseOtp(value: string, index: number): { value: string; focus: number } {
  if (index < value.length)
    return { value: value.slice(0, index) + value.slice(index + 1), focus: index };
  if (index === 0) return { value, focus: 0 };
  return { value: value.slice(0, index - 1) + value.slice(index), focus: index - 1 };
}
