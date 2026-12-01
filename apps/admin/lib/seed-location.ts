// Toạ độ đặt bài khởi động (E1): đọc ô nhập "lat, lng" (dán thẳng từ Google Maps), định dạng lại để hiển thị.
// Không import runtime file lib khác để node --test nạp trực tiếp được.

export interface LatLng {
  lat: number;
  lng: number;
}

const NUMBER = String.raw`[-+]?\d{1,3}(?:\.\d+)?`;
const PAIR = new RegExp(`^\\s*\\(?\\s*(${NUMBER})\\s*[,;\\s]\\s*(${NUMBER})\\s*\\)?\\s*$`);

/** "21.0285, 105.8542" / "21.0285 105.8542" / "(21.0285,105.8542)" → toạ độ; sai dạng hoặc ngoài phạm vi → null. */
export function parseLatLng(text: string): LatLng | null {
  const match = PAIR.exec(text);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}

/** 6 chữ số thập phân (~0,1 m) — đủ chính xác, đọc gọn. */
export function formatLatLng({ lat, lng }: LatLng): string {
  return `${Number(lat.toFixed(6))}, ${Number(lng.toFixed(6))}`;
}

export function mapsUrl({ lat, lng }: LatLng): string {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

/** Toạ độ trùng nhau (sai số làm tròn) — để biết đang chọn đúng vị trí đã lưu nào. */
export function sameLatLng(a: LatLng, b: LatLng): boolean {
  return Math.abs(a.lat - b.lat) < 1e-6 && Math.abs(a.lng - b.lng) < 1e-6;
}
