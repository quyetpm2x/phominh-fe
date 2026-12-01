import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';

import type { AdminPostDetail, AdminPostListItem } from './useAdminPosts';
import { useAdminErrorText } from './useAdminResource';
import { useCachedQuery } from './useCachedQuery';

import { adminFetch } from '@/lib/adminApi';
import { appendPage, patchPost, postsPath, type PostFilters, type PostPage } from '@/lib/post-list';

const FILTER_KEYS = ['status', 'postType', 'topic', 'displayMode', 'search'] as const;

/** Bộ lọc nằm trên URL (?status=removed&search=…) — tải lại / gửi link / bấm Back giữ nguyên. */
function useUrlFilters(): [PostFilters, (next: PostFilters) => void] {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const filters = React.useMemo(
    () =>
      Object.fromEntries(
        FILTER_KEYS.flatMap((key) => (params.get(key) ? [[key, params.get(key)]] : [])),
      ),
    [params],
  ) as PostFilters;
  const setFilters = React.useCallback(
    (next: PostFilters) => {
      const query = postsPath(next).split('?')[1];
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router],
  );
  return [filters, setFilters];
}

/**
 * Dòng danh sách cập nhật từ chi tiết bài: chỉ lấy các trường dòng đang có (chi tiết còn bình luận, ảnh... không lưu vào
 * danh sách). Trường chi tiết không có (ảnh bìa) giữ nguyên giá trị cũ.
 */
function toListItem(detail: AdminPostDetail, current: AdminPostListItem): AdminPostListItem {
  const source = detail as unknown as Record<string, unknown>;
  const picked = Object.fromEntries(
    Object.keys(current).flatMap((key) => (source[key] === undefined ? [] : [[key, source[key]]])),
  );
  return { ...current, ...picked, imageCount: detail.images.length };
}

// Danh sách bài J1: phân trang con trỏ ("Xem thêm" nối 30 bài kế), mỗi bộ lọc cache riêng — quay lại trang / bộ lọc đã xem
// không gọi lại API, chỉ tải khi chưa có hoặc bấm Tải lại. Thao tác trong modal xong chỉ tải lại đúng bài đó.
export function usePostsList() {
  const errorText = useAdminErrorText();
  const [filters, setFilters] = useUrlFilters();
  const query = useCachedQuery<PostPage<AdminPostListItem>>(postsPath(filters));
  const { data, mutate } = query;
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [moreError, setMoreError] = React.useState<string | null>(null);

  const loadMore = React.useCallback(async () => {
    if (!data?.nextCursor) return;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const next = await adminFetch<PostPage<AdminPostListItem>>(
        postsPath(filters, data.nextCursor),
      );
      mutate((current) => appendPage(current, next));
    } catch (err) {
      setMoreError(errorText(err));
    } finally {
      setLoadingMore(false);
    }
  }, [data?.nextCursor, filters, mutate, errorText]);

  const refreshPost = React.useCallback(
    async (id: string) => {
      try {
        const detail = await adminFetch<AdminPostDetail>(`/api/admin/posts/${id}`);
        mutate((current) => {
          const row = current.items.find((item) => item.id === id);
          return row ? patchPost(current, toListItem(detail, row), filters.status) : current;
        });
      } catch {
        void query.reload();
      }
    },
    [filters.status, mutate, query],
  );

  return {
    page: data,
    filters,
    setFilters,
    error: query.error,
    loading: query.loading,
    refreshing: query.refreshing,
    fetchedAt: query.fetchedAt,
    reload: query.reload,
    loadMore,
    loadingMore,
    moreError,
    refreshPost,
  };
}
