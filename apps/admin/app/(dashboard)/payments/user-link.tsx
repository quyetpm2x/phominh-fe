'use client';

import { useAdminUserModal } from '@/hooks/useAdminUserModal';

// Tên người nhận bấm được → mở hồ sơ ở tab "Rút tiền" (lịch sử rút, hoạt động, phiên đăng nhập, bài viết) để soát trước
// khi duyệt. Tên trên, SĐT dưới để cột bảng gọn. Tài khoản đã xoá hẳn (userId null): chỉ hiện tên, không mở được.
export function UserLink({
  userId,
  name,
  phone,
}: {
  userId: string | null;
  name: string;
  phone: string | null;
}) {
  const openUser = useAdminUserModal();
  if (!userId) return <span className="italic text-stone-500">{name}</span>;
  return (
    <button
      type="button"
      onClick={() => openUser(userId, { tab: 'payouts' })}
      title="Xem hồ sơ, lịch sử hoạt động và rút tiền"
      className="group block text-left"
    >
      <span className="group-hover:text-primary font-semibold text-stone-900 underline decoration-stone-300 underline-offset-2 group-hover:decoration-current">
        {name}
      </span>
      <span className="mt-0.5 block text-xs tabular-nums text-stone-600">{phone}</span>
    </button>
  );
}
