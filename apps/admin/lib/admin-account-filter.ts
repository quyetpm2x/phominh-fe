// Lọc tại chỗ cho A3 (Tài khoản & phân quyền). Danh sách admin tải 1 lần (ít dòng) nên lọc ngay trên client. Hàm thuần —
// test chạy thẳng bằng node --test.

import { foldText } from './select-nav.ts';

export type AdminRoleFilter = 'all' | 'owner' | 'admin';
export type TwoFactorFilter = 'all' | 'on' | 'off';

export interface AdminAccountFilter {
  search: string;
  role: AdminRoleFilter;
  twoFactor: TwoFactorFilter;
}

export const EMPTY_ADMIN_FILTER: AdminAccountFilter = { search: '', role: 'all', twoFactor: 'all' };

interface FilterableAdmin {
  name: string;
  email: string;
  isOwner: boolean;
  twoFactorEnabled: boolean;
}

/** Đang thu hẹp bằng bộ lọc phụ (tìm / 2FA) — tab vai trò không tính, để quyết định hiện "Xoá bộ lọc". */
export function isAdminFilterNarrowed(filter: AdminAccountFilter): boolean {
  return filter.search.trim() !== '' || filter.twoFactor !== 'all';
}

function matchesRole(admin: FilterableAdmin, role: AdminRoleFilter): boolean {
  if (role === 'owner') return admin.isOwner;
  if (role === 'admin') return !admin.isOwner;
  return true;
}

function matchesTwoFactor(admin: FilterableAdmin, twoFactor: TwoFactorFilter): boolean {
  if (twoFactor === 'on') return admin.twoFactorEnabled;
  if (twoFactor === 'off') return !admin.twoFactorEnabled;
  return true;
}

/** Tìm theo tên hoặc email (không cần gõ dấu, không phân biệt hoa thường) + vai trò + trạng thái 2FA. Giữ thứ tự gốc. */
export function filterAdminAccounts<T extends FilterableAdmin>(
  admins: readonly T[],
  filter: AdminAccountFilter,
): T[] {
  const text = foldText(filter.search.trim());
  return admins.filter(
    (admin) =>
      matchesRole(admin, filter.role) &&
      matchesTwoFactor(admin, filter.twoFactor) &&
      (!text || foldText(`${admin.name} ${admin.email}`).includes(text)),
  );
}

/** Số tài khoản theo từng tab vai trò, đếm trên kết quả đã qua tìm + lọc 2FA để số trên tab khớp cái sẽ thấy. */
export function countAdminRoles(
  admins: readonly FilterableAdmin[],
  filter: AdminAccountFilter,
): Record<AdminRoleFilter, number> {
  const rows = filterAdminAccounts(admins, { ...filter, role: 'all' });
  const owner = rows.filter((admin) => admin.isOwner).length;
  return { all: rows.length, owner, admin: rows.length - owner };
}
