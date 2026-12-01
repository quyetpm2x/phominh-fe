import { Suspense } from 'react';

import { AdminSkeleton } from '@/components/admin-loading';

// Trang hiện tại đọc từ URL (?page=, useSearchParams) — Next.js bắt buộc bọc Suspense.
export default function ContactLeadsLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<AdminSkeleton />}>{children}</Suspense>;
}
