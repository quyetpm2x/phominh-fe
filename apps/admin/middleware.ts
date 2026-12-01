import { NextResponse, type NextRequest } from 'next/server';

import { ADMIN_COOKIE, backendUrl } from './lib/admin-session-server';
import { canOpenPath } from './lib/nav';

const NO_ACCESS = '/no-access';

type Permissions = { isOwner: boolean; permissions: string[] };

/** Backend bọc mọi response trong { data }; sai dạng thì trả null. */
function parsePermissions(body: unknown): Permissions | null {
  const data = (body as { data?: unknown } | null)?.data as Partial<Permissions> | undefined;
  if (!data || typeof data.isOwner !== 'boolean' || !Array.isArray(data.permissions)) return null;
  return {
    isOwner: data.isOwner,
    permissions: data.permissions.filter((k) => typeof k === 'string'),
  };
}

const SESSION_CHECK_TIMEOUT_MS = 5000;

/** Phiên hợp lệ nhưng đọc không ra quyền thì vẫn cho qua (backend vẫn chặn từng API), không khoá admin ngoài cửa. */
async function fetchSession(
  token: string,
): Promise<{ session: boolean; permissions: Permissions | null }> {
  try {
    const result = await fetch(`${backendUrl()}/api/admin/me/permissions`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(SESSION_CHECK_TIMEOUT_MS),
    });
    if (!result.ok) return { session: false, permissions: null };
    return { session: true, permissions: parsePermissions(await result.json().catch(() => null)) };
  } catch {
    return { session: false, permissions: null };
  }
}

// Trang thuộc menu mà admin thiếu quyền (gõ thẳng URL) chuyển sang /no-access.
// Đây chỉ là lớp chặn giao diện, backend vẫn chặn từng API.
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === '/login' || pathname.startsWith('/api/')) return NextResponse.next();
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const { session, permissions } = token
    ? await fetchSession(token)
    : { session: false, permissions: null };
  if (!session) return NextResponse.redirect(new URL('/login', request.url));
  // Kèm query vì /analytics?tab=g8 chỉ Owner xem được.
  if (permissions && pathname !== NO_ACCESS && !canOpenPath(pathname + search, permissions)) {
    const url = new URL(NO_ACCESS, request.url);
    url.searchParams.set('from', pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
// Ảnh tĩnh công khai (animated-emoji) không cần gọi backend cho từng file.
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|animated-emoji/).*)'],
};
