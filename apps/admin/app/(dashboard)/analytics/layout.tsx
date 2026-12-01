import { Suspense } from 'react';

import { AdminSkeleton } from '@/components/admin-loading';

// Bộ lọc thống kê đọc từ URL (useSearchParams), Next.js bắt buộc bọc Suspense.
export default function AnalyticsLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<AdminSkeleton />}>{children}</Suspense>;
}
