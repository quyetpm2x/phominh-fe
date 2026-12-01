'use client';
import { createContext, useContext } from 'react';

/** Tab mở sẵn khi bật modal hồ sơ (vd từ trang rút tiền thì vào thẳng "Rút tiền"). */
export type UserModalTab = 'posts' | 'votes' | 'sessions' | 'payouts';

export type OpenUserModal = (userId: string, options?: { tab?: UserModalTab }) => void;

export const AdminUserModalContext = createContext<OpenUserModal | null>(null);
export function useAdminUserModal() {
  const open = useContext(AdminUserModalContext);
  if (!open) throw new Error('AdminUserModalProvider is required');
  return open;
}
