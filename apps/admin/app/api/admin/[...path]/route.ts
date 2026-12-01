import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { ADMIN_COOKIE, backendUrl, sameOrigin } from '@/lib/admin-session-server';

const MAX_PROXY_BODY_CHARS = 1024 * 1024;
const PROXY_TIMEOUT_MS = 30_000;

async function proxy(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!['GET', 'HEAD'].includes(request.method) && !sameOrigin(request))
    return NextResponse.json({ message: 'Origin không hợp lệ' }, { status: 403 });
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: 'Chưa đăng nhập admin' }, { status: 401 });
  const { path } = await context.params;
  if (!path.every((part) => /^[a-zA-Z0-9_-]+$/.test(part)))
    return NextResponse.json({ message: 'Đường dẫn không hợp lệ' }, { status: 400 });
  // Không nhận URL upstream từ client, không chuyển cookie hoặc Authorization do client tự gửi.
  const target = `${backendUrl()}/api/admin/${path.join('/')}?${new URL(request.url).searchParams}`;
  const body = ['GET', 'HEAD'].includes(request.method) ? undefined : await request.text();
  if (body && body.length > MAX_PROXY_BODY_CHARS)
    return NextResponse.json({ message: 'Request quá lớn' }, { status: 413 });
  const response = await fetch(target, {
    method: request.method,
    body,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(PROXY_TIMEOUT_MS),
  }).catch(() => null);
  if (!response)
    return NextResponse.json({ message: 'Không kết nối được máy chủ' }, { status: 502 });
  return new NextResponse(response.body, {
    status: response.status,
    headers: {
      'Content-Type': response.headers.get('content-type') ?? 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}
export { proxy as GET, proxy as POST, proxy as PATCH, proxy as PUT, proxy as DELETE };
