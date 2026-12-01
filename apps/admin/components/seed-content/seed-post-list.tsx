'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { SeedPostCard } from './seed-post-card';
import { SeedPostToolbar } from './seed-post-toolbar';

import { AdminSkeleton, LoadingButton, SkeletonBlock } from '@/components/admin-loading';
import { useColumnCount } from '@/hooks/useColumnCount';
import type { SeedPostItem } from '@/hooks/useSeedContent';
import type { SeedPostList as SeedPostListState } from '@/hooks/useSeedPostList';
import { masonryColumns } from '@/lib/masonry-columns';
import { isSeedFilterNarrowed, seedStatusTabs, type SeedPostFilter } from '@/lib/seed-post-filter';

// Bài khởi động dạng lưới thẻ bài như feed app, mới nhất trước; thanh lọc phía trên (tab trạng thái, tìm, chọn vị trí /
// chủ đề / loại / người đăng) gửi lên server — lọc trên TOÀN BỘ bài khởi động, mỗi lần 50 bài, "Xem thêm" tải tiếp.
// Bấm "Xem chi tiết" mở modal kiểm duyệt.
export function SeedPostList({
  list,
  freshId,
  onOpen,
}: {
  list: SeedPostListState;
  freshId: string | null;
  onOpen: (postId: string) => void;
}) {
  const { page, facets, filter } = list;
  // Số đếm (facets) về cùng trang đầu: chưa có thì chưa biết có thanh lọc hay không → khung xương thanh lọc.
  const toolbarLoading = facets === null && !list.error;
  const hasToolbar = (facets?.total ?? 0) > 0;

  return (
    <section
      aria-labelledby="seed-list-title"
      className="rounded-xl border border-stone-200 bg-white shadow-sm"
    >
      <header
        className={cn(
          'flex items-baseline justify-between gap-3 px-5 pt-4',
          hasToolbar || toolbarLoading ? 'pb-1' : 'border-b border-stone-200 pb-4',
        )}
      >
        <h2 id="seed-list-title" className="text-base font-semibold text-stone-900">
          Bài khởi động đã đăng
        </h2>
        <span className="text-xs text-stone-600">Mới nhất trước</span>
      </header>
      {hasToolbar ? (
        <SeedPostToolbar
          filter={filter}
          tabs={seedStatusTabs(facets)}
          options={list.options}
          page={page}
          loading={page === null && !list.error}
          onFilter={list.patchFilter}
        />
      ) : toolbarLoading ? (
        <ToolbarSkeleton />
      ) : null}
      <ListBody list={list} freshId={freshId} onOpen={onOpen} />
      {page?.nextCursor ? <LoadMore list={list} /> : null}
    </section>
  );
}

/** Cùng khuôn thanh lọc thật (hàng tab + số bài, hàng ô tìm + ô chọn) để lúc có dữ liệu không xô lệch. */
function ToolbarSkeleton() {
  return (
    <div role="status" aria-label="Đang tải bộ lọc" className="border-b border-stone-200">
      <div className="flex items-center justify-between gap-6 border-b border-stone-100 px-3 py-3">
        <div className="flex gap-4 px-3">
          {['w-16', 'w-20', 'w-16', 'w-20'].map((width, index) => (
            <SkeletonBlock key={index} label="" className={cn('h-5', width)} />
          ))}
        </div>
        <SkeletonBlock label="" className="h-4 w-16" />
      </div>
      <div className="flex flex-wrap items-center gap-2 p-3">
        <SkeletonBlock label="" className="h-9 min-w-56 flex-1" />
        <SkeletonBlock label="" className="h-[1.875rem] w-48" />
        <SkeletonBlock label="" className="h-[1.875rem] w-48" />
      </div>
    </div>
  );
}

function ListBody({
  list,
  freshId,
  onOpen,
}: {
  list: SeedPostListState;
  freshId: string | null;
  onOpen: (postId: string) => void;
}) {
  const { page } = list;
  if (page === null) {
    return list.error ? null : (
      <div className="p-5">
        <AdminSkeleton compact />
      </div>
    );
  }
  if (page.items.length === 0) {
    return (
      <p className="px-5 py-10 text-center text-sm text-stone-600">
        {emptyText(list.facets?.total ?? 0, list.filter)}
      </p>
    );
  }
  return <SeedPostGrid posts={page.items} freshId={freshId} onOpen={onOpen} />;
}

function LoadMore({ list }: { list: SeedPostListState }) {
  return (
    <div className="flex justify-center rounded-b-xl bg-stone-100 px-4 pb-4">
      <LoadingButton
        type="button"
        loading={list.loadingMore}
        onClick={() => void list.loadMore()}
        className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
      >
        Xem thêm bài
      </LoadingButton>
    </div>
  );
}

function emptyText(total: number, filter: SeedPostFilter): string {
  if (total === 0) return 'Chưa có bài khởi động nào. Soạn bài đầu tiên ở khung phía trên.';
  if (isSeedFilterNarrowed(filter))
    return 'Không có bài nào khớp bộ lọc. Thử bỏ bớt điều kiện lọc.';
  return 'Không có bài nào ở trạng thái này.';
}

// Lưới thẻ: thứ tự đọc ngang (xoay vòng qua các cột), mỗi cột xếp liền — xem masonryColumns.
function SeedPostGrid({
  posts,
  freshId,
  onOpen,
}: {
  posts: SeedPostItem[];
  freshId: string | null;
  onOpen: (postId: string) => void;
}) {
  const columns = masonryColumns(posts, useColumnCount());
  return (
    <div className="flex items-start gap-4 rounded-b-xl bg-stone-100 p-4">
      {columns.map((column, index) => (
        <ul key={index} className="flex min-w-0 flex-1 flex-col gap-4">
          {column.map((post) => (
            <SeedPostCard
              key={post.id}
              post={post}
              placeName={post.placeName}
              fresh={post.id === freshId}
              onOpen={() => onOpen(post.id)}
            />
          ))}
        </ul>
      ))}
    </div>
  );
}
