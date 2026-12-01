// Chỉ chạy phía server nên không cần CORS; BACKEND_API_URL không có NEXT_PUBLIC_ để không lộ ra client bundle.
const BACKEND_API_URL = process.env.BACKEND_API_URL ?? 'http://localhost:3000';

const PUBLIC_PREVIEW_REVALIDATE_SECONDS = 60;

interface ErrorBody {
  message?: string | string[];
}

export type PostPublicLeadResult = { ok: true } | { ok: false; error: string };

// path không có tiền tố /api/public/, vd 'contact-messages'.
export async function postPublicLead(path: string, body: unknown): Promise<PostPublicLeadResult> {
  try {
    const res = await fetch(`${BACKEND_API_URL}/api/public/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      // Không để form treo mãi khi backend không phản hồi.
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return { ok: true };

    // Body lỗi không phải JSON (vd trang 502 HTML của proxy) thì dùng câu báo lỗi mặc định.
    const data = (await res.json().catch(() => null)) as ErrorBody | null;
    const message = data?.message;
    const error = Array.isArray(message)
      ? message.join(', ')
      : (message ?? 'Chưa gửi được. Thử lại sau ít phút.');
    return { ok: false, error };
  } catch {
    return { ok: false, error: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.' };
  }
}

// path không có tiền tố /api/public/, vd 'posts/abc'. null khi 404 hoặc không gọi được backend.
export async function getPublicResource<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_API_URL}/api/public/${path}`, {
      next: { revalidate: PUBLIC_PREVIEW_REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: T };
    return body.data ?? null;
  } catch {
    return null;
  }
}
