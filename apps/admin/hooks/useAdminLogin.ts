import { useRouter } from 'next/navigation';
import * as React from 'react';

import { AdminApiError, adminLogin, getMe } from '@/lib/adminApi';

/** Câu server trả khi mật khẩu đúng nhưng tài khoản đã bật 2 lớp. */
const NEED_OTP_MESSAGE = 'Cần mã xác thực 2 lớp';

// Lỗi lúc đang ở modal nhập mã hiện trong modal, lỗi bước 1 hiện dưới form.
export function useAdminLogin() {
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [needOtp, setNeedOtp] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [otpError, setOtpError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  // Hỏi /api/admin/me thay vì tin cookie còn tồn tại, vì token có thể đã hết hạn hoặc bị thu hồi.
  const [checkingSession, setCheckingSession] = React.useState(true);

  React.useEffect(() => {
    void getMe()
      .then(() => router.replace('/'))
      .catch(() => setCheckingSession(false));
  }, [router]);

  const attempt = async (code?: string) => {
    setError(null);
    setOtpError(null);
    setLoading(true);
    try {
      await adminLogin(email, password, code);
      router.push('/');
    } catch (err) {
      const message = err instanceof AdminApiError ? err.message : 'Không kết nối được máy chủ';
      if (!code && message === NEED_OTP_MESSAGE) setNeedOtp(true);
      else if (code) setOtpError(message);
      else setError(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    needOtp,
    error,
    otpError,
    loading,
    checkingSession,
    attempt,
    closeOtp: () => {
      setNeedOtp(false);
      setOtpError(null);
    },
  };
}
