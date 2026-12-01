import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';

import { adminFetch } from '@/lib/adminApi';
import type { PostType } from '@/lib/post-extras-format';
import type { SeedExtras } from '@/lib/seed-post-input';

export interface SeedPostImage {
  kind: 'image' | 'video';
  url: string;
  previewUrl: string | null;
  thumbUrl: string | null;
  width: number | null;
  height: number | null;
  durationMs: number | null;
}

export interface SeedPostItem {
  id: string;
  content: string;
  postType: PostType;
  topic: string;
  lat: number;
  lng: number;
  /** Tên vị trí admin gõ lúc đăng (riêng tư, cư dân không thấy). */
  placeLabel: string | null;
  addressText: string | null;
  gifId: string | null;
  likeIcon: string;
  likeGifId: string | null;
  /** active / removed (đã gỡ) / expired. */
  status: string;
  voteCount: number;
  commentCount: number;
  viewCount: number;
  shareCount: number;
  createdAt: string;
  images: SeedPostImage[];
  /** Admin đã đăng (theo nhật ký thao tác); null = bài cũ thiếu nhật ký. */
  postedBy: { id: string; name: string } | null;
  /** Tên vị trí server tính: tên gõ lúc đăng → vị trí đã lưu / khu thí điểm trùng toạ độ → null. */
  placeName: string | null;
}

export type CreateSeedPostInput = {
  lat: number;
  lng: number;
  locationName?: string;
  content: string;
  topic: string;
  media?: SeedMediaInput[];
} & SeedExtras;

/** 1 mục ảnh / video gửi kèm bài khởi động (khớp PostMediaInputDto của backend). */
export type SeedMediaInput =
  | { kind: 'image'; url: string; width?: number; height?: number }
  | {
      kind: 'video';
      url: string;
      previewUrl: string;
      thumbUrl: string;
      width?: number;
      height?: number;
      durationMs: number;
    };

const BASE = '/api/admin/seed-posts';

// Đăng bài khởi động thủ công (tai-lieu-chuc-nang.md #100). Danh sách bài đã đăng ở useSeedPostList — đăng xong gọi
// `onCreated` để tải lại trang đầu.
export function useSeedContent(onCreated: () => Promise<void>) {
  const errorText = useAdminErrorText();
  const [error, setError] = React.useState<string | null>(null);
  const [creating, setCreating] = React.useState(false);

  /** Trả id bài vừa đăng (để danh sách làm nổi bài mới), lỗi thì null. */
  async function createSeedPost(input: CreateSeedPostInput): Promise<string | null> {
    setCreating(true);
    setError(null);
    try {
      const created = await adminFetch<{ id: string }>(BASE, {
        method: 'POST',
        body: JSON.stringify(input),
      });
      await onCreated();
      return created.id;
    } catch (err) {
      setError(errorText(err));
      return null;
    } finally {
      setCreating(false);
    }
  }

  return { error, creating, createSeedPost };
}
