import * as React from 'react';

import { useAdminErrorText } from '@/hooks/useAdminResource';
import { adminFetch } from '@/lib/adminApi';
import { userActionRequest, type UserAction } from '@/lib/user-action-request';

/** Phát khi 1 người dùng vừa bị đổi (khoá, CTV…) để bảng C1 và modal hồ sơ đang mở cùng tải lại. */
export const USER_CHANGED_EVENT = 'admin-user-changed';

/** Nghe sự kiện người dùng đổi; `userId` null = nghe mọi người (bảng danh sách). */
export function useOnUserChanged(userId: string | null, onChange: () => void) {
  const latest = React.useRef(onChange);
  latest.current = onChange;
  React.useEffect(() => {
    const listener = (event: Event) => {
      const changed = (event as CustomEvent<string>).detail;
      if (userId === null || changed === userId) latest.current();
    };
    window.addEventListener(USER_CHANGED_EVENT, listener);
    return () => window.removeEventListener(USER_CHANGED_EVENT, listener);
  }, [userId]);
}

// Chạy 1 thao tác lên người dùng; xong thì báo cho các màn đang hiện người đó tải lại.
export function useUserAction(userId: string) {
  const errorText = useAdminErrorText();
  const [running, setRunning] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const run = React.useCallback(
    async (action: UserAction, reason: string): Promise<boolean> => {
      setRunning(true);
      setError(null);
      try {
        const request = userActionRequest(userId, action, reason, Date.now());
        await adminFetch(request.path, {
          method: request.method,
          ...(request.body ? { body: JSON.stringify(request.body) } : {}),
        });
        window.dispatchEvent(new CustomEvent(USER_CHANGED_EVENT, { detail: userId }));
        return true;
      } catch (err) {
        setError(errorText(err));
        return false;
      } finally {
        setRunning(false);
      }
    },
    [userId, errorText],
  );
  return { run, running, error, clearError: () => setError(null) };
}
