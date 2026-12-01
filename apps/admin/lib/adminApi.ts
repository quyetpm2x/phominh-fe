'use client';

import { trackRequest } from './request-activity';
import { cacheClear } from './resource-cache';

// API admin đi qua Next.js BFF; JWT chỉ nằm trong cookie HttpOnly.
interface Envelope<T> {
  data: T;
}

interface ErrorBody {
  message?: string | string[];
}

async function performLogout(): Promise<void> {
  const response = await fetch('/api/auth/session', { method: 'DELETE' });
  if (!response.ok) throw new Error('Chưa đăng xuất được');
}

export class AdminApiError extends Error {}

/** So khớp nguyên câu ở isSessionExpired để chuyển về /login. */
export const SESSION_EXPIRED_MESSAGE = 'Phiên đăng nhập đã hết hạn — đăng nhập lại';

export function isSessionExpired(err: unknown): boolean {
  return err instanceof AdminApiError && err.message === SESSION_EXPIRED_MESSAGE;
}

function errorMessage(body: ErrorBody | null): string | undefined {
  const message = body?.message;
  return Array.isArray(message) ? message.join(', ') : message;
}

async function sessionStillValid(failedPath: string): Promise<boolean> {
  if (failedPath === '/api/admin/me') return false;
  // Lỗi mạng khi hỏi lại thì coi như hết phiên, an toàn hơn giữ admin ở trạng thái lửng.
  const res = await fetch('/api/admin/me', { cache: 'no-store' }).catch(() => null);
  return res?.ok === true;
}

export interface AdminInfo {
  id: string;
  email: string;
  name: string;
  isOwner: boolean;
}

// Xác thực riêng, không dùng chung OTP của user thường.
async function performLogin(email: string, password: string, otp?: string): Promise<AdminInfo> {
  const res = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, ...(otp ? { otp } : {}) }),
  });
  // Body không phải JSON (vd 502 HTML từ proxy) thì null, rơi vào nhánh báo lỗi bên dưới.
  const body = (await res.json().catch(() => null)) as Envelope<{
    accessToken: string;
    admin: AdminInfo;
  }> | null;

  if (!res.ok || !body) {
    const fallback = res.status >= 500 ? 'Không kết nối được máy chủ' : 'Sai email hoặc mật khẩu';
    throw new AdminApiError(errorMessage(body as ErrorBody | null) ?? fallback);
  }

  return body.data.admin;
}

// Ném AdminApiError để nơi gọi tự quyết định về /login hay báo thiếu quyền.
async function performAdminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!path.startsWith('/api/admin/')) throw new AdminApiError('Đường dẫn không hợp lệ');
  const res = await fetch(path, {
    ...options,
    cache: 'no-store',
    headers: {
      // FormData: để trình duyệt tự đặt multipart kèm boundary.
      ...(options.body && !(options.body instanceof FormData)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...options.headers,
    },
  });

  // 204 hoặc body không phải JSON thì null; lỗi HTTP vẫn xử lý theo res.status.
  const body = (await res.json().catch(() => null)) as Envelope<T> | ErrorBody | null;
  // 401 không luôn là hết phiên: backend cũng trả 401 cho "Mật khẩu hiện tại không đúng", "Sai mật khẩu"...
  // Chỉ đăng xuất khi phiên thật sự hết hạn.
  if (res.status === 401 && !(await sessionStillValid(path))) {
    // Xoá cookie thất bại cũng không sao, phiên đã hết hạn.
    await clearAdminToken().catch(() => undefined);
    throw new AdminApiError(SESSION_EXPIRED_MESSAGE);
  }
  if (!res.ok) {
    throw new AdminApiError(
      errorMessage(body as ErrorBody | null) ?? 'Có lỗi xảy ra, thử lại sau.',
    );
  }
  return (body as Envelope<T> | null)?.data as T;
}

export function getMe(): Promise<AdminInfo> {
  return adminFetch<AdminInfo>('/api/admin/me');
}

export function changeAdminPassword(currentPassword: string, newPassword: string): Promise<void> {
  return adminFetch('/api/admin/me/password', {
    method: 'PATCH',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

// Xoá cache để admin sau không thấy dữ liệu hay quyền của phiên trước.
export function clearAdminToken(): Promise<void> {
  cacheClear();
  return trackRequest('writes', performLogout, 'logout');
}
export function adminLogin(email: string, password: string, otp?: string): Promise<AdminInfo> {
  cacheClear();
  return trackRequest('writes', () => performLogin(email, password, otp), 'login');
}
export function adminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const write = !['GET', 'HEAD'].includes(method);
  // Gộp lệnh ghi trùng (bấm đúp) theo body; FormData mỗi lần là file khác nên không gộp.
  const key =
    write && !(options.body instanceof FormData)
      ? `${method}:${path}:${typeof options.body === 'string' ? options.body : ''}`
      : undefined;
  return trackRequest(write ? 'writes' : 'reads', () => performAdminFetch<T>(path, options), key);
}
