import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';
import { useLatestRequest } from './useLatestRequest';
import type { SeedPostItem } from './useSeedContent';

import { adminFetch } from '@/lib/adminApi';
import { cacheGet, cacheSet } from '@/lib/resource-cache';
import {
  DEFAULT_SEED_FILTER,
  appendSeedPage,
  effectiveSeedFilter,
  seedFilterOptions,
  seedListPath,
  type SeedFacets,
  type SeedPostFilter,
  type SeedPostPage,
} from '@/lib/seed-post-filter';

type Page = SeedPostPage<SeedPostItem>;

// Trang đầu của 1 bộ lọc (hiện ngay bản trong cache rồi tải lại ngầm) + "Xem thêm" nối trang kế theo con trỏ; đổi bộ lọc
// giữa chừng (begin mới) thì bỏ kết quả cũ. Trang đầu có số theo ô chọn → báo ra `onFacets`.
function useSeedPage(
  path: string,
  morePath: (cursor: string) => string,
  onFacets: (f: SeedFacets) => void,
) {
  const errorText = useAdminErrorText();
  const begin = useLatestRequest();
  const [page, setPage] = React.useState<Page | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const more = React.useRef(morePath);
  more.current = morePath;

  const load = React.useCallback(async () => {
    const current = begin();
    setError(null);
    try {
      const data = await adminFetch<Page>(path);
      cacheSet(path, data);
      if (!current()) return;
      setPage(data);
      if (data.facets) onFacets(data.facets);
    } catch (err) {
      if (current()) setError(errorText(err));
    }
  }, [begin, path, errorText, onFacets]);

  React.useEffect(() => {
    setPage(cacheGet<Page>(path) ?? null);
    void load();
  }, [load, path]);

  const loadMore = React.useCallback(async () => {
    if (!page?.nextCursor) return;
    const current = begin();
    setLoadingMore(true);
    setError(null);
    try {
      const next = await adminFetch<Page>(more.current(page.nextCursor));
      if (current())
        setPage((data) => {
          const merged = data ? appendSeedPage(data, next) : next;
          cacheSet(path, merged);
          return merged;
        });
    } catch (err) {
      if (current()) setError(errorText(err));
    } finally {
      setLoadingMore(false);
    }
  }, [page?.nextCursor, begin, path, errorText]);

  return { page, error, reload: load, loadMore, loadingMore };
}

// Danh sách bài khởi động E1, cùng cách với hàng đợi report (useReportQueue): server lọc + tìm + đếm, mỗi trang 50 bài,
// "Xem thêm" nối trang kế theo con trỏ. Số theo tab / ô chọn không phụ thuộc bộ lọc nên giữ bản mới nhất để ô chọn không
// chớp trống khi đổi lọc.
export function useSeedPostList() {
  const [rawFilter, setFilter] = React.useState<SeedPostFilter>(DEFAULT_SEED_FILTER);
  const [facets, setFacets] = React.useState<SeedFacets | null>(null);
  const options = seedFilterOptions(facets);
  // Chưa có số đếm thì giữ nguyên lựa chọn (không ép về "Mọi …" chỉ vì chưa tải xong).
  const filter = facets ? effectiveSeedFilter(rawFilter, options) : rawFilter;
  const paging = useSeedPage(
    seedListPath(filter),
    (cursor) => seedListPath(filter, cursor),
    setFacets,
  );
  const patchFilter = React.useCallback(
    (patch: Partial<SeedPostFilter>) => setFilter((current) => ({ ...current, ...patch })),
    [],
  );
  return { ...paging, facets, options, filter, patchFilter };
}

export type SeedPostList = ReturnType<typeof useSeedPostList>;
