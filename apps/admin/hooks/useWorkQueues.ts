import * as React from 'react';

import { useAdminResource } from '@/hooks/useAdminResource';
import type { ScreenId } from '@/lib/types';

export interface WorkQueue {
  id: ScreenId;
  count: number;
  oldestAt: string | null;
}

const CHANGED_EVENT = 'admin:work-queues-changed';

/** Gọi sau khi admin xử lý xong 1 việc trong hàng đợi để số báo trên menu cập nhật ngay (không cần chuyển trang). */
export function notifyWorkQueuesChanged(): void {
  window.dispatchEvent(new Event(CHANGED_EVENT));
}

/** Số việc đang chờ theo từng màn hình, dùng cho A2 và số báo trên menu. */
export function useWorkQueues() {
  const resource = useAdminResource<WorkQueue[]>('/api/admin/analytics/work-queues');
  const { reload } = resource;
  React.useEffect(() => {
    const onChanged = () => void reload();
    window.addEventListener(CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(CHANGED_EVENT, onChanged);
  }, [reload]);
  return resource;
}
