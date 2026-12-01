import * as React from 'react';

import { usePilotAreas, type PilotAreaItem } from './usePilotAreas';

import { useConfirm } from '@/components/confirm-dialog';
import { deactivateConfirm, locationChangeConfirm } from '@/components/pilot-areas/area-confirms';
import { isLocationChange, type PilotAreaValue } from '@/lib/pilot-area-form';

/** 'new' = đang mở form thêm khu; id = đang sửa khu đó; null = không mở form nào (mỗi lúc chỉ 1 form). */
export type EditingTarget = 'new' | string | null;

// Điều phối màn E2: mở/đóng form, hỏi xác nhận trước thay đổi lớn (đổi vùng, tắt khu) rồi mới gọi API.
export function usePilotAreaEditor() {
  const pilot = usePilotAreas();
  const [confirm, confirmDialog] = useConfirm();
  const [editing, setEditing] = React.useState<EditingTarget>(null);

  async function saveNew(value: PilotAreaValue) {
    if (await pilot.create(value)) setEditing(null);
  }

  async function saveEdit(
    area: PilotAreaItem,
    value: PilotAreaValue,
    patch: Partial<PilotAreaValue>,
  ) {
    if (isLocationChange(patch) && !(await confirm(locationChangeConfirm(area, value, patch))))
      return;
    if (await pilot.update(area.id, patch)) setEditing(null);
  }

  async function toggle(area: PilotAreaItem, next: boolean) {
    if (!next && !(await confirm(deactivateConfirm(area)))) return;
    await pilot.toggleActive(area.id, next);
  }

  return { ...pilot, editing, setEditing, saveNew, saveEdit, toggle, confirmDialog };
}
