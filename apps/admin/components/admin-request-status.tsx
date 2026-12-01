'use client';
import * as React from 'react';

import { LoadingSpinner } from './admin-loading';

import { requestActivity } from '@/lib/request-activity';

/** Bao phủ cả request tải lại nền và những trang chưa có dữ liệu hiển thị cục bộ. */
export function AdminRequestStatus() {
  const { reads, writes } = React.useSyncExternalStore(
    requestActivity.subscribe,
    requestActivity.getSnapshot,
    requestActivity.getServerSnapshot,
  );
  const pending = reads + writes > 0;
  const [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    if (!pending) {
      setVisible(false);
      return;
    }
    const timer = setTimeout(() => setVisible(true), 180);
    return () => clearTimeout(timer);
  }, [pending]);
  if (!pending || !visible) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="border-border text-primary pointer-events-none fixed bottom-5 right-5 z-[100] flex items-center gap-2 rounded-full border bg-white px-3 py-2 text-xs font-medium shadow-lg"
    >
      <LoadingSpinner />
      {writes ? 'Đang xử lý yêu cầu…' : 'Đang tải dữ liệu…'}
    </div>
  );
}
