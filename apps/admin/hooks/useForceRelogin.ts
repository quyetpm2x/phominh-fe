import { useRouter } from 'next/navigation';
import * as React from 'react';

import { clearAdminToken } from '@/lib/adminApi';

/**
 * Đổi mật khẩu hoặc bật / tắt 2FA thì backend thu hồi phiên hiện tại ngay.
 * Báo rõ rồi đưa về /login thay vì để request kế tiếp lỗi 401 khó hiểu.
 */
export function useForceRelogin() {
  const router = useRouter();
  return React.useCallback(
    async (message: string) => {
      window.alert(`${message} Vui lòng đăng nhập lại.`);
      // Phiên đã bị thu hồi nên xoá cookie lỗi cũng không sao, /login vẫn bắt đăng nhập lại.
      await clearAdminToken().catch(() => undefined);
      router.replace('/login');
    },
    [router],
  );
}
