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

/** Câu báo hết phiên — so khớp nguyên câu (isSessionExpired) để chuyển về /login. */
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
  const res = await fetch('/api/admin/me', { cache: 'no-store' }).catch(() => null);
  return res?.ok === true;
}

export interface AdminInfo {
  id: string;
  email: string;
  name: string;
  isOwner: boolean;
}

// Xác thực riêng biệt, không dùng chung OTP user thường (bussiness §9.1 A1) — POST /api/admin/auth/sessions.
async function performLogin(email: string, password: string, otp?: string): Promise<AdminInfo> {
  const res = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, ...(otp ? { otp } : {}) }),
  });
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

// Dùng cho mọi route /api/admin/* cần Bearer token — ném AdminApiError khi 401/403/lỗi khác,
// để nơi gọi tự quyết định điều hướng lại /login hay hiện thông báo thiếu quyền.
async function performAdminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!path.startsWith('/api/admin/')) throw new AdminApiError('Đường dẫn không hợp lệ');
  const res = await fetch(path, {
    ...options,
    cache: 'no-store',
    headers: {
      // FormData (tải ảnh): để trình duyệt tự đặt multipart kèm boundary.
      ...(options.body && !(options.body instanceof FormData)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...options.headers,
    },
  });

  const body = (await res.json().catch(() => null)) as Envelope<T> | ErrorBody | null;
  // 401 không phải lúc nào cũng là hết phiên: backend trả 401 cho "Mật khẩu hiện tại không đúng",
  // "Sai mật khẩu" (tắt 2FA)... Chỉ đăng xuất khi phiên thật sự không còn hợp lệ.
  if (res.status === 401 && !(await sessionStillValid(path))) {
    await clearAdminToken().catch(() => undefined);
    throw new AdminApiError(SESSION_EXPIRED_MESSAGE);
  }
  if (!res.ok) {
    throw new AdminApiError(
      errorMessage(body as ErrorBody | null) ?? 'Có lỗi xảy ra, thử lại sau.',
    );
  }
  // 204 (duyệt, xoá...) không có nội dung.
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

// Đăng xuất / đăng nhập: xoá cache dữ liệu (resource-cache) để admin sau không thấy dữ liệu / quyền của phiên trước.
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
  // Gộp lệnh ghi trùng (bấm đúp) theo body chuỗi; body file (FormData) mỗi lần là 1 file khác nên không gộp.
  const key =
    write && !(options.body instanceof FormData)
      ? `${method}:${path}:${typeof options.body === 'string' ? options.body : ''}`
      : undefined;
  return trackRequest(write ? 'writes' : 'reads', () => performAdminFetch<T>(path, options), key);
}
