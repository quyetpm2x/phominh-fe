import type { ScreenId } from './types';

// Lọc + sắp xếp "Hàng đợi cần xử lý" (A2). Test: work-queue-sort.test.mjs.

export interface QueueItem {
  id: ScreenId;
  count: number;
  oldestAt: string | null;
}

export type QueueSort = 'oldest' | 'count' | 'id';
export type QueueFilter = 'all' | 'pending';

const waitedMs = (item: QueueItem) =>
  item.oldestAt ? Date.now() - new Date(item.oldestAt).getTime() : -1;

const BY: Record<QueueSort, (a: QueueItem, b: QueueItem) => number> = {
  // Chờ lâu nhất trước; mục không có việc xuống cuối.
  oldest: (a, b) => waitedMs(b) - waitedMs(a),
  count: (a, b) => b.count - a.count,
  id: (a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }),
};

/** Không đổi mảng gốc. Bằng nhau thì giữ thứ tự theo mã màn hình cho ổn định. */
export function sortQueues<T extends QueueItem>(
  items: readonly T[],
  sort: QueueSort,
  filter: QueueFilter,
): T[] {
  return items
    .filter((item) => filter === 'all' || item.count > 0)
    .sort((a, b) => BY[sort](a, b) || BY.id(a, b));
}
