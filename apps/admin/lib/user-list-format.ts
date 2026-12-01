// Không import gì để node --test nạp trực tiếp được.

/** Đọc theo nhịp 4-3-3; số lạ giữ nguyên. */
export function formatVnPhone(phone: string): string {
  const local = phone.replace(/^\+84/, '0');
  const match = /^(0\d{3})(\d{3})(\d{3})$/.exec(local);
  return match ? match.slice(1).join(' ') : phone;
}

/**
 * Tên Việt gọi bằng chữ cuối nên lấy chữ đầu của từ cuối ("Nguyễn Văn An" ra "A"), không lấy 2 chữ đầu.
 * Tên toàn số (mặc định là SĐT) thì lấy 2 số cuối.
 */
export function avatarInitial(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const last = words[words.length - 1] ?? '';
  if (/^\d+$/.test(last)) return last.slice(-2);
  return (last[0] ?? '?').toLocaleUpperCase('vi-VN');
}

/** Cố định theo id để mỗi người luôn cùng 1 màu. */
export function avatarTone(id: string, count: number): number {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % count;
}
