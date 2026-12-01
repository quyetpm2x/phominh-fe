export function formatCount(value: number): string {
  return value.toLocaleString('vi-VN');
}

/** Cùng hậu tố "đ" với app mobile (src/lib/money.ts). */
export function formatVnd(value: number): string {
  return `${formatCount(value)}đ`;
}
