'use client';

import { cn } from '@pho-minh/ui';
import { useState } from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { PostDetailModal } from '@/components/post-detail-modal';
import { POST_GRID, PostRow } from '@/components/posts/post-row';
import { PostsToolbar } from '@/components/posts/posts-toolbar';
import type { AdminPostListItem } from '@/hooks/useAdminPosts';
import { usePostsList } from '@/hooks/usePostsList';
import { fetchedAtLabel } from '@/lib/payout-list';
import { totalLabel } from '@/lib/post-list';

// Quản lý bài đăng J1 (tai-lieu-chuc-nang.md mục 120). Phân trang con trỏ: mỗi lần "Xem thêm" chỉ đọc 30 bài kế theo index,
// không đếm lại tổng (bảng triệu bài vẫn nhanh như bảng trăm bài). Mỗi bộ lọc cache riêng, chỉ tải lại khi bấm Tải lại;
// ẩn / bỏ ẩn trong modal xong thì chỉ tải lại đúng bài đó.
export default function PostsPage() {
  const list = usePostsList();
  const [openPostId, setOpenPostId] = useState<string | null>(null);
  const page = list.page;

  return (
    <>
      <section
        aria-label="Danh sách bài đăng"
        className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
      >
        <PostsToolbar
          value={list.filters}
          totalText={page ? totalLabel(page.total, page.totalKind) : ''}
          loading={page === null && !list.error}
          fetchedText={list.fetchedAt ? fetchedAtLabel(list.fetchedAt) : ''}
          refreshing={list.refreshing}
          onReload={() => void list.reload()}
          onChange={list.setFilters}
        />
        <AdminError message={list.error} className="mx-5 mt-4" />
        <div className="overflow-x-auto">
          <div className="min-w-[52rem]">
            <ListHeader />
            {!list.error || page !== null ? (
              <PostsListBody
                posts={page?.items ?? null}
                filtered={Object.values(list.filters).some(Boolean)}
                onSelect={setOpenPostId}
              />
            ) : null}
          </div>
        </div>
        {page && page.items.length > 0 ? (
          <LoadMore
            shown={page.items.length}
            total={totalLabel(page.total, page.totalKind)}
            hasMore={page.nextCursor !== null}
            loading={list.loadingMore}
            error={list.moreError}
            onMore={() => void list.loadMore()}
          />
        ) : null}
      </section>

      {openPostId && (
        <PostDetailModal
          postId={openPostId}
          onClose={(changed) => {
            setOpenPostId(null);
            // Chỉ xem rồi đóng thì không gọi gì; có thao tác thì tải lại đúng bài đó.
            if (changed) void list.refreshPost(openPostId);
          }}
        />
      )}
    </>
  );
}

function ListHeader() {
  return (
    <div
      className={cn(
        POST_GRID,
        'bg-stone-25 border-b border-stone-200 px-5 py-2 text-xs font-semibold text-stone-600',
      )}
    >
      <div className="pl-[3.75rem]">Bài đăng</div>
      <div>Tác giả</div>
      <div className="text-right">Tương tác</div>
      <div className="text-right">Đăng lúc</div>
    </div>
  );
}

function PostsListBody({
  posts,
  filtered,
  onSelect,
}: {
  posts: AdminPostListItem[] | null;
  filtered: boolean;
  onSelect: (id: string) => void;
}) {
  if (posts === null) return <AdminSkeleton />;
  if (posts.length === 0) {
    return (
      <div className="px-5 py-12 text-center text-sm text-stone-600">
        {filtered ? 'Không có bài đăng nào khớp bộ lọc.' : 'Chưa có bài đăng nào.'}
      </div>
    );
  }
  return (
    <>
      {posts.map((p) => (
        <PostRow key={p.id} post={p} onSelect={() => onSelect(p.id)} />
      ))}
    </>
  );
}

function LoadMore(props: {
  shown: number;
  total: string;
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  onMore: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-2 border-t border-stone-200 px-5 py-4 text-xs text-stone-600">
      <AdminError message={props.error} />
      <span className="tabular-nums">
        Đang hiện {props.shown.toLocaleString('vi-VN')}
        {props.total ? ` / ${props.total}` : ''}
      </span>
      {props.hasMore ? (
        <LoadingButton
          type="button"
          loading={props.loading}
          onClick={props.onMore}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
        >
          Xem thêm 30 bài
        </LoadingButton>
      ) : (
        <span>Đã hết bài.</span>
      )}
    </div>
  );
}
