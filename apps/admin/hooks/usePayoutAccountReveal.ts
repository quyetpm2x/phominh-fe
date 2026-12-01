import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';

import { adminFetch } from '@/lib/adminApi';

// Mỗi lần xem là 1 dòng nhật ký admin ở backend, nên số đã xem giữ trong component, bấm lại không gọi API.
export function usePayoutAccountReveal() {
  const errorText = useAdminErrorText();
  const [revealed, setRevealed] = React.useState<Record<string, string>>({});
  const [revealingId, setRevealingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const reveal = React.useCallback(
    async (payoutId: string) => {
      setRevealingId(payoutId);
      setError(null);
      try {
        const { accountNumber } = await adminFetch<{ accountNumber: string }>(
          `/api/admin/payouts/${payoutId}/account-reveals`,
          { method: 'POST' },
        );
        setRevealed((current) => ({ ...current, [payoutId]: accountNumber }));
      } catch (err) {
        setError(errorText(err));
      } finally {
        setRevealingId(null);
      }
    },
    [errorText],
  );

  return { revealed, revealingId, error, reveal };
}

export type PayoutAccountReveal = ReturnType<typeof usePayoutAccountReveal>;
