import { redirect } from 'next/navigation';

// C8 cũ (phiếu tin tưởng & phiên của 1 người) đã gộp vào modal hồ sơ người dùng (tab "Phiếu tin tưởng" / "Phiên đăng
// nhập"). Giữ đường dẫn để link / bookmark cũ chuyển về danh sách người dùng.
export default function UsersC8Page() {
  redirect('/users/c1');
}
