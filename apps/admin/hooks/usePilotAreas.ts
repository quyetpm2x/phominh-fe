import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';

import { adminFetch } from '@/lib/adminApi';
import type { PilotAreaValue } from '@/lib/pilot-area-form';

/** Khu không kèm số liệu, cho ô chọn và bản đồ, để không quét địa lý mỗi lần mở trang. */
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

  // Trả true khi xong để form tự đóng.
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
  // Chỉ gửi trường đã đổi.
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
