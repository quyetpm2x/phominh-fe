import { cache } from 'react';

import { getPublicResource } from './backendApi';

export const APP_PROFILE_DEEP_LINK = (id: string) => `phominh://resident/${id}`;

export interface PublicProfile {
  id: string;
  name: string;
  avatarUrl: string | null;
  trustBadgeLabel: string;
  trusters: number;
  postCount: number;
}

// null khi không tồn tại, tài khoản bị khoá/đang xoá (404) hoặc không gọi được backend.
export const getPublicProfile = cache((id: string): Promise<PublicProfile | null> =>
  getPublicResource<PublicProfile>(`users/${encodeURIComponent(id)}`),
);
