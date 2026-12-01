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
  /** Tên vị trí admin gõ lúc đăng, cư dân không thấy. */
  placeLabel: string | null;
  addressText: string | null;
  gifId: string | null;
  likeIcon: string;
  likeGifId: string | null;
  status: string;
  voteCount: number;
  commentCount: number;
  viewCount: number;
  shareCount: number;
  createdAt: string;
  images: SeedPostImage[];
  /** null = bài thiếu nhật ký thao tác. */
  postedBy: { id: string; name: string } | null;
  /** Server tính: tên gõ lúc đăng, rồi vị trí đã lưu / khu thí điểm trùng toạ độ, không có thì null. */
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

/** Khớp PostMediaInputDto của backend. */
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

// Đăng xong gọi `onCreated` để useSeedPostList tải lại trang đầu.
export function useSeedContent(onCreated: () => Promise<void>) {
  const errorText = useAdminErrorText();
  const [error, setError] = React.useState<string | null>(null);
  const [creating, setCreating] = React.useState(false);

  /** Trả id bài vừa đăng để danh sách làm nổi bài mới; lỗi thì null. */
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
