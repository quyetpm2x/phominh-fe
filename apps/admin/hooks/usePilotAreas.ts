import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';

import { adminFetch } from '@/lib/adminApi';
import type { PilotAreaValue } from '@/lib/pilot-area-form';

/** Khu không kèm số liệu — `/api/admin/pilot-areas/options`, cho ô chọn khu / bản đồ (không quét địa lý mỗi lần mở trang). */
export interface PilotAreaOption {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radiusKm: number;
  estimatedResidents: number | null;
  isActive: boolean;
  createdAt: string;
}

export const PILOT_AREA_OPTIONS_PATH = '/api/admin/pilot-areas/options';

export interface PilotAreaItem extends PilotAreaOption {
  userCount: number;
  postCount: number;
}

// Quản lý khu vực thí điểm (tai-lieu-chuc-nang.md #101) — dữ liệu THẬT từ bảng pilot_areas (mới),
// không phải mock AREAS[] cũ.
type PendingWrite = { kind: 'create' | 'update' | 'toggle'; id: string | null } | null;

export function usePilotAreas() {
  const errorText = useAdminErrorText();
  const [areas, setAreas] = React.useState<PilotAreaItem[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<PendingWrite>(null);

  const load = React.useCallback(async () => {
    setError(null);
    try {
      setAreas(await adminFetch<PilotAreaItem[]>('/api/admin/pilot-areas'));
    } catch (err) {
      setError(errorText(err));
    }
  }, [errorText]);

  React.useEffect(() => {
    void load();
  }, [load]);

  // Mọi thao tác ghi: gọi API rồi tải lại danh sách. Trả true khi xong để form tự đóng.
  async function write(next: NonNullable<PendingWrite>, path: string, init: RequestInit) {
    setPending(next);
    setError(null);
    try {
      await adminFetch(path, init);
      await load();
      return true;
    } catch (err) {
      setError(errorText(err));
      return false;
    } finally {
      setPending(null);
    }
  }

  const base = '/api/admin/pilot-areas';
  const create = (input: PilotAreaValue) =>
    write({ kind: 'create', id: null }, base, { method: 'POST', body: JSON.stringify(input) });
  // Sửa tên/tâm/bán kính — chỉ gửi trường đã đổi.
  const update = (id: string, patch: Partial<PilotAreaValue>) =>
    write({ kind: 'update', id }, `${base}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  const toggleActive = (id: string, isActive: boolean) =>
    write({ kind: 'toggle', id }, `${base}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });

  return {
    areas,
    error,
    reload: load,
    creating: pending?.kind === 'create',
    savingId: pending?.kind === 'update' ? pending.id : null,
    togglingId: pending?.kind === 'toggle' ? pending.id : null,
    create,
    update,
    toggleActive,
  };
}
