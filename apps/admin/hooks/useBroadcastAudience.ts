import * as React from 'react';

import type { AdminUserListItem } from '@/hooks/useAdminUsers';
import { broadcastAudience, type AudienceMode } from '@/lib/broadcast-audience';

// Mỗi lần đổi người nhận gọi `onChange` để màn bỏ số xem trước không còn đúng.
export function useBroadcastAudience(onChange: () => void) {
  const [mode, setModeState] = React.useState<AudienceMode>('all');
  const [areaId, setAreaIdState] = React.useState('');
  const [picked, setPickedState] = React.useState<AdminUserListItem[]>([]);
  const changed =
    <T>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      onChange();
    };
  return {
    mode,
    setMode: changed(setModeState),
    areaId,
    setAreaId: changed(setAreaIdState),
    picked,
    setPicked: changed(setPickedState),
    audience: broadcastAudience(
      mode,
      areaId,
      picked.map((user) => user.id),
    ),
    clearPicked: () => setPickedState([]),
  };
}
