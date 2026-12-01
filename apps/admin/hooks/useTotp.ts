import * as React from 'react';

import { useAdminErrorText, useAdminResource } from '@/hooks/useAdminResource';
import { useForceRelogin } from '@/hooks/useForceRelogin';
import { usePendingAction } from '@/hooks/usePendingAction';
import { adminFetch } from '@/lib/adminApi';

const TOTP_PATH = '/api/admin/me/2fa';

type TotpAction = 'setup' | 'enable' | 'disable';

export interface TotpSetup {
  secret: string;
  uri: string;
}

// Bật / tắt xong backend đổi dấu phiên làm mọi phiên cũ hết hiệu lực, nên báo rồi đưa về màn đăng nhập.
export function useTotp() {
  const errorText = useAdminErrorText();
  const { pending, run } = usePendingAction();
  const { data, error } = useAdminResource<{ enabled: boolean }>(TOTP_PATH);
  const [setup, setSetup] = React.useState<TotpSetup | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const relogin = useForceRelogin();
  // Thao tác đang chạy: 'setup' | 'enable' | 'disable'.
  const send = async <T>(key: TotpAction, method: 'POST' | 'PATCH', payload: object = {}) =>
    run(key, async (): Promise<T | null> => {
      setActionError(null);
      try {
        return await adminFetch<T>(TOTP_PATH, { method, body: JSON.stringify(payload) });
      } catch (err) {
        setActionError(errorText(err));
        return null;
      }
    });
  return {
    enabled: data?.enabled ?? null,
    error,
    actionError,
    pending,
    setup,
    startSetup: async () => {
      const result = await send<TotpSetup>('setup', 'POST');
      if (result) setSetup(result);
    },
    clearError: () => setActionError(null),
    cancelSetup: () => {
      setSetup(null);
      setActionError(null);
    },
    enable: async (code: string) => {
      if (await send('enable', 'PATCH', { enabled: true, code }))
        await relogin('Đã bật xác thực 2 lớp.');
    },
    disable: async (password: string, code: string) => {
      if (await send('disable', 'PATCH', { enabled: false, password, code }))
        await relogin('Đã tắt xác thực 2 lớp.');
    },
  };
}
