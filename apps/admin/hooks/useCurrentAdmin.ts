import { useAdminResource } from '@/hooks/useAdminResource';
import type { AdminInfo } from '@/lib/adminApi';
export function useCurrentAdmin() {
  const { data, ...state } = useAdminResource<AdminInfo>('/api/admin/me');
  return { admin: data, ...state };
}
