// Chỉ dùng ở server/middleware. Không đưa JWT về JavaScript phía browser.
export const ADMIN_COOKIE = 'admin_access_token';
export const backendUrl = () =>
  process.env.BACKEND_API_URL ?? process.env.NEXT_PUBLIC_BACKEND_API_URL ?? 'http://localhost:3000';
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
  maxAge: 8 * 60 * 60,
};
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  const expected =
    process.env.ADMIN_APP_URL ??
    (host ? `${new URL(request.url).protocol}//${host}` : new URL(request.url).origin);
  return origin !== null && origin === expected;
}
