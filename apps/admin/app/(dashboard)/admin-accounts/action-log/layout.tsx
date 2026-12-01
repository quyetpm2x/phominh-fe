import { Suspense } from 'react';

import { AdminSkeleton } from '@/components/admin-loading';

// Next.js bắt buộc bọc Suspense khi trang dùng useSearchParams.
export default function ActionLogLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<AdminSkeleton />}>{children}</Suspense>;
}
