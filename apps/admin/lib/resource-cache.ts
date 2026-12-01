// Cache dữ liệu GET trong bộ nhớ của tab trình duyệt (không lưu xuống máy): quay lại trang / tab đã xem thì hiện ngay dữ liệu
// cũ rồi tải lại ngầm (stale-while-revalidate) thay vì skeleton mỗi lần. Giữ tối đa 100 mục, bỏ mục lâu không dùng nhất.
// Đăng xuất thì xoá sạch. Không import gì để node --test nạp trực tiếp được.

const MAX_ENTRIES = 100;
const entries = new Map<string, unknown>();

export function cacheGet<T>(key: string): T | undefined {
  if (!entries.has(key)) return undefined;
  const value = entries.get(key) as T;
  // Đưa lên cuối = mới dùng gần nhất.
  entries.delete(key);
  entries.set(key, value);
  return value;
}

export function cacheSet(key: string, value: unknown): void {
  entries.delete(key);
  entries.set(key, value);
  while (entries.size > MAX_ENTRIES) {
    const oldest = entries.keys().next().value;
    if (oldest === undefined) break;
    entries.delete(oldest);
  }
}

/** Bỏ 1 mục (dữ liệu đã cũ sau khi sửa) — lần mở sau sẽ tải mới. */
export function cacheDelete(key: string): void {
  entries.delete(key);
}

/** Bỏ mọi mục có khoá thoả điều kiện (vd mọi trang của 1 danh sách vừa đổi). */
export function cacheDeleteWhere(match: (key: string) => boolean): void {
  for (const key of [...entries.keys()]) if (match(key)) entries.delete(key);
}

export function cacheClear(): void {
  entries.clear();
}

export const cacheSize = () => entries.size;

// Gộp request GET trùng đang chạy: nhiều chỗ cùng cần 1 đường dẫn (vd sidebar + Dashboard cùng tải hàng việc) thì dùng chung
// 1 request thay vì bắn song song nhiều cái giống hệt.
const inflight = new Map<string, Promise<unknown>>();

export function sharedRequest<T>(key: string, start: () => Promise<T>): Promise<T> {
  const running = inflight.get(key);
  if (running) return running as Promise<T>;
  const promise = start().finally(() => inflight.delete(key));
  inflight.set(key, promise);
  return promise;
}

export const inflightSize = () => inflight.size;
