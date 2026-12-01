import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';

import type { AccountStatus } from '@/lib/accountLockActions';
import { adminFetch } from '@/lib/adminApi';
import { queryMatchesUser } from '@/lib/lookup-match';

export type { AccountStatus };

export interface AdminUserLookupResult {
  id: string;
  nickname: string | null;
  phoneNumber: string;
  realName: string | null;
  accountStatus: AccountStatus;
  statusReason: string | null;
  restrictedUntil: string | null;
  trusters: number;
  createdAt: string;
}

// Tìm lại đúng người đang hiện thì bỏ qua, chỉ `refresh` mới tải lại.
// Bấm nhanh nhiều người thì chỉ nhận kết quả của lần bấm cuối.
export function useAccountLock() {
  const errorText = useAdminErrorText();
  const [result, setResult] = React.useState<AdminUserLookupResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const latest = React.useRef(0);

  async function fetchUser(query: string): Promise<void> {
    const request = ++latest.current;
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetch<AdminUserLookupResult>(
        `/api/admin/users/lookup?query=${encodeURIComponent(query)}`,
      );
      if (request === latest.current) setResult(data);
    } catch (err) {
      if (request !== latest.current) return;
      setResult(null);
      setError(errorText(err));
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }

  function lookup(query: string): Promise<void> {
    const trimmed = query.trim();
    if (!trimmed || (result && queryMatchesUser(trimmed, result))) return Promise.resolve();
    return fetchUser(trimmed);
  }

  function refresh(): Promise<void> {
    return result ? fetchUser(result.id) : Promise.resolve();
  }

  return { result, error, loading, lookup, refresh };
}
