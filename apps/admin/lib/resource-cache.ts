// Cache GET trong bộ nhớ tab, stale-while-revalidate: quay lại trang đã xem thì hiện ngay dữ liệu cũ thay vì skeleton.
// LRU 100 mục, đăng xuất thì xoá sạch. Không import gì để node --test nạp trực tiếp được.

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

export function cacheDeleteWhere(match: (key: string) => boolean): void {
  for (const key of [...entries.keys()]) if (match(key)) entries.delete(key);
}

export function cacheClear(): void {
  entries.clear();
}

export const cacheSize = () => entries.size;

// Gộp GET trùng đang chạy (vd sidebar và Dashboard cùng tải hàng việc) thành 1 request.
const inflight = new Map<string, Promise<unknown>>();

export function sharedRequest<T>(key: string, start: () => Promise<T>): Promise<T> {
  const running = inflight.get(key);
  if (running) return running as Promise<T>;
  const promise = start().finally(() => inflight.delete(key));
  inflight.set(key, promise);
  return promise;
}

export const inflightSize = () => inflight.size;
