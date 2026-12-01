import * as React from 'react';

import { useAdminErrorText } from '@/hooks/useAdminResource';
import { adminFetch } from '@/lib/adminApi';
import { UserPostFeed } from '@/lib/user-post-feed';

export interface AdminUserPost {
  id: string;
  content: string;
  status: 'active' | 'removed' | 'expired';
  createdAt: string;
  displayMode: 'real_name' | 'nickname';
  voteCount: number;
  commentCount: number;
  imageCount: number;
  previewUrl: string | null;
}
export interface AdminUserPostPage {
  items: AdminUserPost[];
  total: number;
  pageSize: number;
  hasMore: boolean;
  nextCursor: string | null;
}
/** Tải nối tiếp theo cursor; unmount/đổi người dùng huỷ request và không nhận kết quả cũ. */
export function useAdminUserPosts(userId: string) {
  const errorText = useAdminErrorText();
  const feed = React.useMemo(
    () =>
      new UserPostFeed<AdminUserPost>(
        (cursor, signal) =>
          adminFetch<AdminUserPostPage>(
            `/api/admin/users/${encodeURIComponent(userId)}/posts${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`,
            { signal },
          ),
        errorText,
      ),
    [userId, errorText],
  );
  const state = React.useSyncExternalStore(feed.subscribe, feed.getSnapshot, feed.getSnapshot);
  React.useEffect(() => {
    void feed.loadMore();
    return feed.cancel;
  }, [feed]);
  return {
    ...state,
    loading: state.loading || (!state.loaded && !state.error),
    loadMore: feed.loadMore,
    retry: feed.retry,
  };
}
