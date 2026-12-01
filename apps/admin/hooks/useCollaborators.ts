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
  /** Tài khoản đăng nhập trang admin; null = CTV cũ đánh dấu trước khi có tính năng này. */
  adminAccount: {
    id: string;
    email: string;
    permissionKeys: string[];
    twoFactorEnabled: boolean;
  } | null;
}

// Quản lý cộng tác viên (ngoài phạm vi tài liệu chức năng gốc — bổ sung theo yêu cầu vận hành,
// thảo luận 2026-08-17). Số liệu THẬT tính trực tiếp từ Post/Vote/Comment/app_sessions theo khoảng
// ngày truyền vào — không lưu sẵn, xem CollaboratorsService. Các hành động sửa đổi (đánh dấu/gỡ/đặt
// mục tiêu) tách sang useCollaboratorActions để giữ file này gọn.
export function useCollaborators(dateFrom: string, dateTo: string) {
  const params = new URLSearchParams({ dateFrom, dateTo });
  const { data, error, reload, loading, refreshing } = useAdminResource<CollaboratorStatsItem[]>(
    `/api/admin/collaborators?${params}`,
  );
  const [actionError, setError] = React.useState<string | null>(null);
  return { items: data, error: error ?? actionError, setError, reload, loading, refreshing };
}
