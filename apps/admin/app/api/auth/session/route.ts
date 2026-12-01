import { NextResponse } from 'next/server';

import {
  ADMIN_COOKIE,
  backendUrl,
  sameOrigin,
  sessionCookieOptions,
} from '@/lib/admin-session-server';

export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json({ message: 'Origin không hợp lệ' }, { status: 403 });
  const raw = await request.text();
  if (raw.length > 8192) return NextResponse.json({ message: 'Request quá lớn' }, { status: 413 });
  // Backend sập/timeout hoặc trả HTML (502 từ proxy) thì báo lỗi máy chủ, không để route ném 500 trống
  // khiến trang đăng nhập hiểu nhầm thành "Sai email hoặc mật khẩu".
  const response = await fetch(`${backendUrl()}/api/admin/auth/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: raw,
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  }).catch(() => null);
  const body = await response?.json().catch(() => null);
  if (!response || (!response.ok && !body))
    return NextResponse.json({ message: 'Không kết nối được máy chủ' }, { status: 502 });
  if (!response.ok) return NextResponse.json(body, { status: response.status });
  if (typeof body?.data?.accessToken !== 'string')
    return NextResponse.json({ message: 'Phản hồi đăng nhập không hợp lệ' }, { status: 502 });
  const result = NextResponse.json(
    { data: { admin: body.data.admin } },
    { headers: { 'Cache-Control': 'no-store' } },
  );
  result.cookies.set(ADMIN_COOKIE, body.data.accessToken, sessionCookieOptions);
  return result;
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json({ message: 'Origin không hợp lệ' }, { status: 403 });
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(ADMIN_COOKIE, '', { ...sessionCookieOptions, maxAge: 0 });
  return response;
}
