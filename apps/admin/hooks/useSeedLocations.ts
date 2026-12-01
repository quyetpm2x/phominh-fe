import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';

import { adminFetch } from '@/lib/adminApi';

export interface SeedLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

const BASE = '/api/admin/seed-posts/locations';

// Vị trí đặt bài khởi động đã lưu (dùng chung mọi admin). Lưu cùng tên = cập nhật toạ độ.
export function useSeedLocations() {
  const errorText = useAdminErrorText();
  const [locations, setLocations] = React.useState<SeedLocation[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    adminFetch<SeedLocation[]>(BASE)
      .then(setLocations)
      .catch((err: unknown) => {
        // Lỗi thì coi như chưa có vị trí đã lưu — vẫn nhập toạ độ tay được, không treo "Đang tải…".
        setLocations([]);
        setError(errorText(err));
      });
  }, [errorText]);

  async function save(input: Omit<SeedLocation, 'id'>): Promise<boolean> {
    setSaving(true);
    setError(null);
    try {
      const saved = await adminFetch<SeedLocation>(BASE, {
        method: 'POST',
        body: JSON.stringify(input),
      });
      // Cập nhật tại chỗ từ phản hồi — không tải lại cả danh sách.
      setLocations((current) => [saved, ...(current ?? []).filter((l) => l.id !== saved.id)]);
      return true;
    } catch (err) {
      setError(errorText(err));
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await adminFetch(`${BASE}/${id}`, { method: 'DELETE' });
      setLocations((current) => (current ?? []).filter((l) => l.id !== id));
    } catch (err) {
      setError(errorText(err));
    }
  }

  return { locations, error, saving, save, remove };
}
