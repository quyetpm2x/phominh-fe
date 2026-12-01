import { useRouter } from 'next/navigation';
import * as React from 'react';

import { clearAdminToken } from '@/lib/adminApi';

/**
 * Backend gắn dấu mật khẩu + 2FA vào phiên admin: đổi mật khẩu hoặc bật/tắt 2FA xong thì phiên hiện tại
 * bị thu hồi ngay. Báo rõ cho admin rồi đưa về /login, thay vì để request kế tiếp lỗi 401 khó hiểu.
 */
export function useForceRelogin() {
  const router = useRouter();
  return React.useCallback(
    async (message: string) => {
      window.alert(`${message} Vui lòng đăng nhập lại.`);
      await clearAdminToken().catch(() => undefined);
      router.replace('/login');
    },
    [router],
  );
}
