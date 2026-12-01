// Khớp backend admin-grant.util: Owner cấp được mọi quyền; admin khác chỉ cấp quyền mình đang có, riêng quyền quản lý
// tài khoản admin chỉ Owner cấp. Chưa biết quyền của mình (đang tải / lỗi) thì không khoá ô nào — backend vẫn chặn.
export const OWNER_ONLY_PERMISSION = 'manage_admins';

export interface GrantAccess {
  isOwner: boolean;
  can: (key: string) => boolean;
}

/** Lý do không cấp được quyền này (hiện cạnh ô tick), null = cấp được. */
export function grantBlockReason(key: string, access: GrantAccess | null): string | null {
  if (!access || access.isOwner) return null;
  if (key === OWNER_ONLY_PERMISSION) return 'chỉ Owner cấp';
  return access.can(key) ? null : 'bạn không có quyền này';
}
