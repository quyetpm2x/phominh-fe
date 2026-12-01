// Hàm thuần cho danh sách bài J1 (phân trang con trỏ): đường dẫn theo bộ lọc, nối trang, sửa 1 dòng tại chỗ, nhãn tổng.

export interface PostFilters {
  status?: string;
  topic?: string;
  displayMode?: string;
  postType?: string;
  search?: string;
}

export type TotalKind = 'exact' | 'estimate' | 'atLeast';

export interface PostPage<T> {
  items: T[];
  nextCursor: string | null;
  total: number | null;
  totalKind: TotalKind | null;
}

/** Bộ lọc → đường dẫn API (khoá cache). Thứ tự tham số cố định để 2 lần cùng bộ lọc trúng cùng 1 khoá. */
export function postsPath(filters: PostFilters, cursor?: string): string {
  const params = new URLSearchParams();
  for (const key of ['status', 'postType', 'topic', 'displayMode', 'search'] as const) {
    const value = filters[key]?.trim();
    if (value) params.set(key, value);
  }
  if (cursor) params.set('cursor', cursor);
  const query = params.toString();
  return query ? `/api/admin/posts?${query}` : '/api/admin/posts';
}

/** Nối trang kế vào danh sách đang có. Giữ tổng của trang đầu (trang sau không đếm lại); bỏ dòng trùng nếu có. */
export function appendPage<T extends { id: string }>(
  current: PostPage<T>,
  next: PostPage<T>,
): PostPage<T> {
  const seen = new Set(current.items.map((item) => item.id));
  return {
    items: [...current.items, ...next.items.filter((item) => !seen.has(item.id))],
    nextCursor: next.nextCursor,
    total: current.total,
    totalKind: current.totalKind,
  };
}

/** Sửa 1 bài sau thao tác (ẩn, bỏ ẩn...). Không còn khớp bộ lọc trạng thái đang xem thì bỏ khỏi danh sách. */
export function patchPost<T extends { id: string; status: string }>(
  page: PostPage<T>,
  updated: T,
  statusFilter: string | undefined,
): PostPage<T> {
  const removed = Boolean(statusFilter) && updated.status !== statusFilter;
  const had = page.items.some((item) => item.id === updated.id);
  return {
    ...page,
    items: page.items.flatMap((item) => {
      if (item.id !== updated.id) return [item];
      return removed ? [] : [{ ...item, ...updated }];
    }),
    total:
      removed && had && page.total !== null && page.totalKind === 'exact'
        ? Math.max(0, page.total - 1)
        : page.total,
  };
}

/** "504 bài đăng" · "khoảng 1,2 triệu bài đăng" · "hơn 10.000 bài đăng". */
export function totalLabel(total: number | null, kind: TotalKind | null): string {
  if (total === null || kind === null) return '';
  if (kind === 'atLeast') return `hơn ${total.toLocaleString('vi-VN')} bài đăng`;
  if (kind === 'estimate') {
    if (total >= 1_000_000) {
      const millions = (Math.round(total / 100_000) / 10).toLocaleString('vi-VN');
      return `khoảng ${millions} triệu bài đăng`;
    }
    return `khoảng ${(Math.round(total / 1000) * 1000).toLocaleString('vi-VN')} bài đăng`;
  }
  return `${total.toLocaleString('vi-VN')} bài đăng`;
}

/** Ngày đăng gọn: cùng năm thì bỏ năm ("29/11"), khác năm thì đủ ("29/11/2025"); giờ riêng. Giờ Việt Nam. */
export function postedAt(value: string, now: Date = new Date()): { date: string; time: string } {
  const parts = (d: Date) =>
    Object.fromEntries(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Ho_Chi_Minh',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      })
        .formatToParts(d)
        .map((part) => [part.type, part.value]),
    ) as Record<string, string>;
  const at = parts(new Date(value));
  const sameYear = at.year === parts(now).year;
  return {
    date: sameYear ? `${at.day}/${at.month}` : `${at.day}/${at.month}/${at.year}`,
    time: `${at.hour}:${at.minute}`,
  };
}
