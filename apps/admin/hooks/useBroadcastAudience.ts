import * as React from 'react';

import type { AdminUserListItem } from '@/hooks/useAdminUsers';
import { broadcastAudience, type AudienceMode } from '@/lib/broadcast-audience';

// State "Gửi tới ai" của A6: chế độ (toàn bộ / theo khu / chọn từng người), khu đang chọn và danh sách người chọn tay.
// Mỗi lần đổi người nhận gọi `onChange` (màn bỏ số đã xem trước vì không còn đúng).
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
