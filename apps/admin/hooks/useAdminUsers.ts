import * as React from 'react';

import { useAdminErrorText, useAdminResource } from '@/hooks/useAdminResource';
import { adminFetch } from '@/lib/adminApi';
import { cacheGet, cacheSet } from '@/lib/resource-cache';
import type { TotalKind } from '@/lib/total-count';
import { userListPath, type UserListFilter } from '@/lib/user-list-query';

export interface AdminUserListItem {
  id: string;
  name: string;
  nickname: string | null;
  phoneNumber: string;
  accountStatus: 'active' | 'banned' | 'restricted';
  trusters: number; // số người đang tin tưởng — nguồn của huy hiệu 10 cấp
  trustBadgeLabel: string;
  postCount: number;
  createdAt: string;
}

interface AdminUserListResult {
  items: AdminUserListItem[];
  total: number;
  /** exact / estimate (không lọc, bảng lớn) / atLeast (có lọc, khớp quá 10.000). */
  totalKind?: TotalKind;
  page: number;
  pageSize: number;
}

export interface AdminUserDetail extends AdminUserListItem {
  realName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  isCollaborator: boolean;
  earnViaPostsEnabled: boolean;
  affiliateEnabled: boolean;
  deletionRequestedAt: string | null;
  restrictedUntil: string | null;
  statusReason: string | null;
  postCount: number;
  commentCount: number;
  reportsReceivedCount: number;
  reportsSentCount: number;
}

// Danh sách người dùng (C1): tìm + lọc + sắp xếp ở server, phân trang offset (tai-lieu-chuc-nang.md #91). Trang do
// trang gọi quản lý (nằm trên URL). Gõ nhanh / đổi lọc liên tục bắn nhiều request: chỉ nhận kết quả của request mới nhất.
export function useAdminUsersList(filter: UserListFilter, page: number) {
  const errorText = useAdminErrorText();
  const [result, setResult] = React.useState<AdminUserListResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const latest = React.useRef(0);
  const path = userListPath(filter, page);

  const load = React.useCallback(async () => {
    const request = ++latest.current;
    // Đã xem trang này (cùng bộ lọc) thì hiện ngay bản cũ, tải lại ngầm.
    const cached = cacheGet<AdminUserListResult>(path);
    if (cached) setResult(cached);
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetch<AdminUserListResult>(path);
      cacheSet(path, data);
      if (request === latest.current) setResult(data);
    } catch (err) {
      if (request === latest.current) setError(errorText(err));
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }, [path, errorText]);

  React.useEffect(() => {
    void load();
  }, [load]);

  return {
    users: result?.items ?? null,
    total: result?.total ?? 0,
    totalKind: result?.totalKind ?? null,
    pageSize: result?.pageSize ?? 30,
    error,
    loading,
    reload: load,
  };
}

// Mở hồ sơ trực tiếp; backend vẫn kiểm tra quyền và ghi audit cho mỗi lần đọc.
export function useAdminUserDetail(userId: string | null) {
  const { data, ...state } = useAdminResource<AdminUserDetail>(
    userId ? `/api/admin/users/${userId}` : null,
  );
  return { detail: data, ...state };
}
