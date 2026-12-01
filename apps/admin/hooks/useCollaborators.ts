import * as React from 'react';

import { useAdminResource } from '@/hooks/useAdminResource';

export interface CollaboratorStatsItem {
  id: string;
  name: string;
  phoneNumber: string;
  createdAt: string;
  postsCount: number;
  votesCount: number;
  commentsCount: number;
  postsTarget: number;
  votesTarget: number;
  commentsTarget: number;
  peakHour: number | null;
  /** null = CTV chưa có tài khoản đăng nhập admin. */
  adminAccount: {
    id: string;
    email: string;
    permissionKeys: string[];
    twoFactorEnabled: boolean;
  } | null;
}

// Số liệu tính trực tiếp từ Post/Vote/Comment/app_sessions theo khoảng ngày, không lưu sẵn.
export function useCollaborators(dateFrom: string, dateTo: string) {
  const params = new URLSearchParams({ dateFrom, dateTo });
  const { data, error, reload, loading, refreshing } = useAdminResource<CollaboratorStatsItem[]>(
    `/api/admin/collaborators?${params}`,
  );
  const [actionError, setError] = React.useState<string | null>(null);
  return { items: data, error: error ?? actionError, setError, reload, loading, refreshing };
}
