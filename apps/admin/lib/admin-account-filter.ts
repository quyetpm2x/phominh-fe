// Danh sách admin ít dòng, tải 1 lần nên lọc ngay trên client.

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

/** Tab vai trò không tính là đang lọc. */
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

/** Tìm tên hoặc email không cần dấu. Giữ thứ tự gốc. */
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

/** Đếm trên kết quả đã qua tìm và lọc 2FA để số trên tab khớp cái sẽ thấy. */
export function countAdminRoles(
  admins: readonly FilterableAdmin[],
  filter: AdminAccountFilter,
): Record<AdminRoleFilter, number> {
  const rows = filterAdminAccounts(admins, { ...filter, role: 'all' });
  const owner = rows.filter((admin) => admin.isOwner).length;
  return { all: rows.length, owner, admin: rows.length - owner };
}
