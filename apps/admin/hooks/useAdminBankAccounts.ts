'use client';

import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';
import { useCachedQuery } from './useCachedQuery';
import { notifyWorkQueuesChanged } from './useWorkQueues';

import { adminFetch } from '@/lib/adminApi';
import { withoutId } from '@/lib/payout-list';

export interface AdminBankAccountItem {
  id: string;
  userId: string;
  userName: string;
  userPhoneNumber: string;
  bankCode: string;
  accountNumberMasked: string;
  accountHolderName: string;
  createdAt: string;
}

const BASE = '/api/admin/bank-accounts';
type BankAction = 'verify' | 'reject' | 'reveal';

// Hàng đợi duyệt tài khoản ngân hàng: chỉ tài khoản đã duyệt mới rút được tiền. Danh sách lấy từ cache (chỉ tải khi chưa
// có hoặc bấm Tải lại); duyệt / từ chối xong thì bỏ dòng đó tại chỗ, không tải lại cả danh sách.
export function useAdminBankAccounts() {
  const errorText = useAdminErrorText();
  const query = useCachedQuery<AdminBankAccountItem[]>(`${BASE}?status=pending`);
  const { mutate, reload } = query;
  const [revealed, setRevealed] = React.useState<Record<string, string>>({});
  const [pending, setPending] = React.useState<{ id: string; action: BankAction } | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  const run = React.useCallback(
    async (id: string, action: BankAction, task: () => Promise<void>) => {
      if (pending) return;
      setPending({ id, action });
      setActionError(null);
      try {
        await task();
      } catch (err) {
        setActionError(errorText(err));
        // Admin khác có thể đã xử lý tài khoản này — tải lại để thấy đúng hàng đợi.
        if (action !== 'reveal') void reload();
      } finally {
        setPending(null);
      }
    },
    [errorText, pending, reload],
  );

  const act = (id: string, action: 'verify' | 'reject') =>
    run(id, action, async () => {
      await adminFetch(`${BASE}/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: action === 'verify' ? 'verified' : 'rejected' }),
      });
      mutate((list) => withoutId(list, id));
      notifyWorkQueuesChanged();
    });

  const reveal = (id: string) =>
    run(id, 'reveal', async () => {
      const { accountNumber } = await adminFetch<{ accountNumber: string }>(
        `${BASE}/${id}/reveals`,
        {
          method: 'POST',
        },
      );
      setRevealed((current) => ({ ...current, [id]: accountNumber }));
    });

  return {
    accounts: query.data,
    revealed,
    pendingId: pending?.id ?? null,
    pendingAction: pending?.action ?? null,
    error: actionError ?? query.error,
    fetchedAt: query.fetchedAt,
    refreshing: query.refreshing,
    act,
    reveal,
    reload: () => {
      setActionError(null);
      return reload();
    },
  };
}
