import * as React from 'react';

import { useAdminResource } from '@/hooks/useAdminResource';
import type { ScreenId } from '@/lib/types';

export interface WorkQueue {
  id: ScreenId;
  count: number;
  oldestAt: string | null;
}

const CHANGED_EVENT = 'admin:work-queues-changed';

/** Gọi sau khi xử lý xong 1 việc để số báo trên menu cập nhật ngay. */
export function notifyWorkQueuesChanged(): void {
  window.dispatchEvent(new Event(CHANGED_EVENT));
}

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
