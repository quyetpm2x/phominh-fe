import { cache } from 'react';

import { getPublicResource } from './backendApi';

export const APP_POST_DEEP_LINK = (id: string) => `phominh://post/${id}`;

export interface PublicPostImage {
  url: string;
  width: number | null;
  height: number | null;
}

export interface PublicPost {
  id: string;
  content: string;
  topic: string;
  images: PublicPostImage[];
  createdAt: string;
  authorName: string;
  addressText: string | null;
  likeCount: number;
  commentCount: number;
}

// null khi bài không tồn tại, hết hạn, bị gỡ (404) hoặc không gọi được backend.
// cache() để generateMetadata và trang dùng chung 1 lần gọi.
export const getPublicPost = cache((id: string): Promise<PublicPost | null> =>
  getPublicResource<PublicPost>(`posts/${encodeURIComponent(id)}`),
);

// Render phía server nên phải chốt múi giờ Việt Nam.
export function formatPostTime(iso: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}
