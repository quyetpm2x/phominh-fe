'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';

import { AdminSkeleton } from '@/components/admin-loading';
import { AdminUserPicker } from '@/components/admin-user-picker';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';

// Giữ các link C2 cũ hoạt động, nhưng bỏ hoàn toàn bước nhập lý do.
export default function UsersC2Page() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <UserDetailEntry />
    </Suspense>
  );
}
function UserDetailEntry() {
  const userId = useSearchParams().get('id');
  const open = useAdminUserModal();
  useEffect(() => {
    if (userId) open(userId);
  }, [userId, open]);
  return (
    <div className="max-w-xl">
      <p className="mb-4 text-sm text-stone-600">Chọn người dùng để xem hồ sơ và bài viết.</p>
      <AdminUserPicker onPick={(user) => open(user.id)} />
    </div>
  );
}
