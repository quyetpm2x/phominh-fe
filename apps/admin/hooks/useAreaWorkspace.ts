import * as React from 'react';

import type { EditingTarget } from './usePilotAreaEditor';

import type { PilotAreaItem } from '@/hooks/usePilotAreas';
import {
  coordinateText,
  draftFromArea,
  EMPTY_DRAFT,
  type PilotAreaDraft,
} from '@/lib/pilot-area-form';

/**
 * Trạng thái màn E2 ngoài dữ liệu: nội dung form đang mở (giữ ở đây để bản đồ vẽ vòng xem trước và bấm bản đồ đặt
 * được tâm), khu đang chọn trên bảng, và bộ đếm "bay tới tâm mới" khi gõ / dán xong toạ độ.
 */
export function useAreaWorkspace(setEditing: (target: EditingTarget) => void) {
  const [draft, setDraft] = React.useState<PilotAreaDraft>(EMPTY_DRAFT);
  const [focusId, setFocusId] = React.useState<string | null>(null);
  const [centerJumps, setCenterJumps] = React.useState(0);

  return {
    draft,
    setDraft,
    focusId,
    centerJumps,
    startNew() {
      setDraft(EMPTY_DRAFT);
      setFocusId(null);
      setEditing('new');
    },
    startEdit(area: PilotAreaItem) {
      setDraft(draftFromArea(area));
      setFocusId(area.id);
      setEditing(area.id);
    },
    focus(area: PilotAreaItem) {
      setFocusId((current) => (current === area.id ? null : area.id));
    },
    pick(lat: number, lng: number) {
      setDraft((current) => ({ ...current, lat: coordinateText(lat), lng: coordinateText(lng) }));
    },
    centerEntered: () => setCenterJumps((n) => n + 1),
  };
}

export type AreaWorkspace = ReturnType<typeof useAreaWorkspace>;
