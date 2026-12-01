'use client';
import * as React from 'react';

import { UserDetailModal } from '@/components/user-detail-modal';
import {
  AdminUserModalContext,
  type OpenUserModal,
  type UserModalTab,
} from '@/hooks/useAdminUserModal';

export function AdminUserModalProvider({ children }: { children: React.ReactNode }) {
  const [selected, setSelected] = React.useState<{
    id: string;
    tab?: UserModalTab;
    version: number;
  } | null>(null);
  const version = React.useRef(0);
  const open = React.useCallback<OpenUserModal>(
    (id, options) => setSelected({ id, tab: options?.tab, version: ++version.current }),
    [],
  );
  return (
    <AdminUserModalContext.Provider value={open}>
      {children}
      {selected ? (
        <UserDetailModal
          key={selected.version}
          userId={selected.id}
          initialTab={selected.tab}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </AdminUserModalContext.Provider>
  );
}
