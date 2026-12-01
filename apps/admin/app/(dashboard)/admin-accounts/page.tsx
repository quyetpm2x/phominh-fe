import { AdminAccountsPanel } from '@/components/admin-accounts-panel';

// Không có vai trò cố định: Owner hoặc admin có quyền manage_admins tạo tài khoản và chọn từng quyền.
export default function AdminAccountsPage() {
  return <AdminAccountsPanel />;
}
