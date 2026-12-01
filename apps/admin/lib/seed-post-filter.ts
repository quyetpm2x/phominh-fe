// Server lọc, tìm và đếm trên toàn bộ bài khởi động, phân trang con trỏ 50 bài.
import { POST_TOPIC_LABELS } from './post-topics.ts';
import { ALL_PLACES, UNNAMED_PLACE } from './seed-post-list.ts';

export type SeedStatusFilter = 'all' | 'active' | 'removed' | 'expired';

export interface SeedPostFilter {
  status: SeedStatusFilter;
  search: string;
  place: string;
  topic: string;
  type: string;
  author: string;
}

/** "Xoá bộ lọc" đưa về đây, giữ nguyên tab trạng thái. */
export const EMPTY_SEED_SUBFILTER = {
  search: '',
  place: ALL_PLACES,
  topic: 'all',
  type: 'all',
  author: 'all',
} as const satisfies Omit<SeedPostFilter, 'status'>;

export const DEFAULT_SEED_FILTER: SeedPostFilter = { status: 'all', ...EMPTY_SEED_SUBFILTER };

/** Trùng hằng UNKNOWN_AUTHOR của backend, cho bài cũ thiếu nhật ký thao tác. */
export const UNKNOWN_AUTHOR = '__unknown';

const SEED_API = '/api/admin/seed-posts';

const STATUS_LABEL: Record<SeedStatusFilter, string> = {
  all: 'Tất cả',
  active: 'Đang hiện',
  removed: 'Đã gỡ',
  expired: 'Hết hạn',
};
const TYPE_LABEL: Record<string, string> = {
  life: 'Bài thường',
  poll: 'Khảo sát',
  event: 'Sự kiện',
};

/** count null khi mẫu đếm đã chạm trần: chỉ liệt kê, không có số. */
export interface SeedFacet {
  value: string;
  count: number | null;
  /** null = bài cũ không rõ người đăng. */
  label?: string | null;
}

export interface SeedFacets {
  total: number;
  totalKind: 'exact' | 'atLeast' | 'estimate';
  status: SeedFacet[];
  topic: SeedFacet[];
  type: SeedFacet[];
  author: SeedFacet[];
  place: SeedFacet[];
}

export interface SeedPostPage<P> {
  items: P[];
  nextCursor: string | null;
  /** Chỉ có ở trang đầu. */
  total: number | null;
  totalKind: 'exact' | 'atLeast' | 'estimate' | null;
  /** Đếm trên toàn bộ bài khởi động, chỉ có ở trang đầu. */
  facets: SeedFacets | null;
}

type Option = { value: string; label: string };

/** Giá trị "Mọi …" không gửi. */
export function seedListPath(filter: SeedPostFilter, cursor?: string): string {
  const params = new URLSearchParams();
  if (filter.status !== 'all') params.set('status', filter.status);
  const q = filter.search.trim();
  if (q) params.set('q', q);
  if (filter.place !== ALL_PLACES) params.set('place', filter.place);
  if (filter.topic !== 'all') params.set('topic', filter.topic);
  if (filter.type !== 'all') params.set('type', filter.type);
  if (filter.author !== 'all') params.set('author', filter.author);
  if (cursor) params.set('cursor', cursor);
  const query = params.toString();
  return query ? `${SEED_API}?${query}` : SEED_API;
}

/** Giữ tổng và số theo ô chọn của trang đầu, bỏ bài trùng. */
export function appendSeedPage<P extends { id: string }>(
  current: SeedPostPage<P>,
  next: SeedPostPage<P>,
): SeedPostPage<P> {
  const seen = new Set(current.items.map((item) => item.id));
  return {
    ...current,
    items: [...current.items, ...next.items.filter((item) => !seen.has(item.id))],
    nextCursor: next.nextCursor,
  };
}

const withCount = (label: string, count: number | null) =>
  count === null ? label : `${label} (${count.toLocaleString('vi-VN')})`;

/** Chưa có số thì không hiện số. */
export function seedStatusTabs(facets: SeedFacets | null) {
  const byStatus = new Map((facets?.status ?? []).map((f) => [f.value, f.count]));
  return (Object.keys(STATUS_LABEL) as SeedStatusFilter[]).map((value) => {
    const count = value === 'all' ? facets?.total : (byStatus.get(value) ?? (facets ? 0 : null));
    return { value, label: STATUS_LABEL[value], ...(count == null ? {} : { count }) };
  });
}

function options(allLabel: string, list: SeedFacet[], labelOf: (f: SeedFacet) => string) {
  return [
    { value: 'all', label: allLabel },
    ...list.map((f) => ({ value: f.value, label: withCount(labelOf(f), f.count) })),
  ];
}

/** Chỉ gồm giá trị thật sự có bài; vị trí chưa rõ tên gom cuối. */
export function seedFilterOptions(facets: SeedFacets | null) {
  const place = facets?.place ?? [];
  const sortedPlaces = [
    ...place.filter((f) => f.value !== UNNAMED_PLACE),
    ...place.filter((f) => f.value === UNNAMED_PLACE),
  ];
  return {
    place: options('Mọi vị trí', sortedPlaces, (f) =>
      f.value === UNNAMED_PLACE ? 'Chưa đặt tên' : f.value,
    ),
    topic: options('Mọi chủ đề', facets?.topic ?? [], (f) => POST_TOPIC_LABELS[f.value] ?? f.value),
    type: options('Mọi loại bài', facets?.type ?? [], (f) => TYPE_LABEL[f.value] ?? f.value),
    author: options('Mọi người đăng', facets?.author ?? [], (f) => f.label ?? 'Không rõ (bài cũ)'),
  };
}

export type SeedFilterOptions = ReturnType<typeof seedFilterOptions>;

/** Giá trị đang chọn không còn bài nào thì về "Mọi …" thay vì để danh sách trống khó hiểu. */
export function effectiveSeedFilter(
  filter: SeedPostFilter,
  options: SeedFilterOptions,
): SeedPostFilter {
  const keep = (value: string, list: Option[], fallback: string) =>
    list.some((o) => o.value === value) ? value : fallback;
  return {
    ...filter,
    place: keep(filter.place, options.place, ALL_PLACES),
    topic: keep(filter.topic, options.topic, 'all'),
    type: keep(filter.type, options.type, 'all'),
    author: keep(filter.author, options.author, 'all'),
  };
}

export function isSeedFilterNarrowed(filter: SeedPostFilter): boolean {
  return (
    filter.search !== '' ||
    filter.place !== ALL_PLACES ||
    filter.topic !== 'all' ||
    filter.type !== 'all' ||
    filter.author !== 'all'
  );
}

export function seedTotalLabel(page: SeedPostPage<unknown> | null): string {
  if (!page || page.total === null) return '';
  const count = page.total.toLocaleString('vi-VN');
  return page.totalKind === 'atLeast' ? `hơn ${count} bài` : `${count} bài`;
}
