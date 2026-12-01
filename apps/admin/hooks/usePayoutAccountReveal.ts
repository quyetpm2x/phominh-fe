import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';

import { adminFetch } from '@/lib/adminApi';

// Xem số tài khoản đầy đủ của 1 yêu cầu rút (danh sách chỉ có 4 số cuối). Mỗi lần bấm là 1 lần ghi nhật ký admin ở backend,
// nên số đã xem giữ lại trong phiên của component — không gọi lại khi bấm lần nữa.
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
