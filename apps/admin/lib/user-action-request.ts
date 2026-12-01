// Thao tác của admin lên 1 người dùng (modal hồ sơ + bảng C1) → request gửi backend. Không import runtime file lib khác
// để node --test nạp trực tiếp được.

export type UserAction =
  | {
      kind: 'status';
      status: 'active' | 'restricted' | 'banned';
      /** Hạn chế bao nhiêu ngày kể từ lúc xác nhận. */
      restrictDays?: number;
      label: string;
      danger?: boolean;
      needsReason: boolean;
    }
  | { kind: 'sessions'; label: string; danger: true; needsReason: true }
  | { kind: 'collaborator'; on: boolean; label: string; needsReason: false };

/** Lý do tối thiểu: đăng xuất mọi thiết bị theo ReasonDto (≥5 ký tự); khoá / hạn chế chỉ cần có chữ. */
export function minReasonLength(action: UserAction): number {
  if (!action.needsReason) return 0;
  return action.kind === 'sessions' ? 5 : 1;
}

export const REASON_MAX = 300;

const DAY_MS = 86_400_000;

export function userActionRequest(
  userId: string,
  action: UserAction,
  reason: string,
  now: number,
): { path: string; method: 'PATCH' | 'POST' | 'DELETE'; body?: Record<string, unknown> } {
  const id = encodeURIComponent(userId);
  const text = reason.trim();
  if (action.kind === 'sessions')
    return {
      path: `/api/admin/users/${id}/sessions`,
      method: 'DELETE',
      body: { reason: text },
    };
  if (action.kind === 'collaborator')
    return action.on
      ? { path: '/api/admin/collaborators', method: 'POST', body: { userId } }
      : { path: `/api/admin/collaborators/${id}`, method: 'DELETE' };
  return {
    path: `/api/admin/users/${id}/status`,
    method: 'PATCH',
    body: {
      status: action.status,
      ...(text ? { reason: text } : {}),
      ...(action.restrictDays
        ? { restrictedUntil: new Date(now + action.restrictDays * DAY_MS).toISOString() }
        : {}),
    },
  };
}

/** Quyền backend đòi cho từng thao tác — khớp @RequirePermission ở route tương ứng. */
export function requiredPermission(action: UserAction): string {
  if (action.kind === 'sessions') return 'manage_user_sessions';
  if (action.kind === 'collaborator') return 'manage_collaborators';
  return 'manage_user_lock';
}
