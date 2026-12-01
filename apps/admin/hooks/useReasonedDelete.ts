import * as React from 'react';

import { useAdminErrorText } from '@/hooks/useAdminResource';
import { adminFetch } from '@/lib/adminApi';

// Trả true khi xong để hộp lý do tự đóng.
export function useReasonedDelete(reload: () => Promise<void>) {
  const errorText = useAdminErrorText();
  const [running, setRunning] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const remove = async (path: string, reason: string): Promise<boolean> => {
    setRunning(true);
    setError(null);
    try {
      await adminFetch(path, { method: 'DELETE', body: JSON.stringify({ reason }) });
      await reload();
      return true;
    } catch (err) {
      setError(errorText(err));
      return false;
    } finally {
      setRunning(false);
    }
  };
  return { running, error, remove };
}
