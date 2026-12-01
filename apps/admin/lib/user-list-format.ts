// Định dạng dòng danh sách người dùng (C1). Không import gì để node --test nạp trực tiếp được.

/** +84969534674 → "0969 534 674" (đọc theo nhịp 4-3-3 quen thuộc); số lạ giữ nguyên. */
export function formatVnPhone(phone: string): string {
  const local = phone.replace(/^\+84/, '0');
  const match = /^(0\d{3})(\d{3})(\d{3})$/.exec(local);
  return match ? match.slice(1).join(' ') : phone;
}

/**
 * Chữ trên ảnh đại diện. Tên Việt gọi bằng chữ cuối ("Nguyễn Văn An" → "A"), nên lấy chữ đầu của từ cuối thay vì 2 chữ
 * đầu ("NG" cho mọi người họ Nguyễn). Tên toàn số (tên mặc định là SĐT) → 2 số cuối.
 */
export function avatarInitial(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const last = words[words.length - 1] ?? '';
  if (/^\d+$/.test(last)) return last.slice(-2);
  return (last[0] ?? '?').toLocaleUpperCase('vi-VN');
}

/** Chọn 1 trong `count` màu ảnh đại diện, cố định theo id để mỗi người luôn cùng 1 màu. */
export function avatarTone(id: string, count: number): number {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % count;
}
