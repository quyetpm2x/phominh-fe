'use client';
import type { ReactNode } from 'react';

import { useAdminUserModal } from '@/hooks/useAdminUserModal';
export function AdminUserButton({
  userId,
  children,
  className,
}: {
  userId: string;
  children: ReactNode;
  className?: string;
}) {
  const open = useAdminUserModal();
  return (
    <button type="button" onClick={() => open(userId)} className={className}>
      {children}
    </button>
  );
}
