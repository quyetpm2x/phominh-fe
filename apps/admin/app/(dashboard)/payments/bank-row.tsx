'use client';

import { UserLink } from './user-link';

import { LoadingButton } from '@/components/admin-loading';
import { PayoutAccountCell } from '@/components/payout-account-cell';
import type { AdminBankAccountItem, useAdminBankAccounts } from '@/hooks/useAdminBankAccounts';
import { splitDateTime } from '@/lib/payout-display';

const CELL = 'px-4 py-3.5 align-top';
const BUTTON = 'whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-40';

export function BankRow({
  account,
  bank,
  onReject,
}: {
  account: AdminBankAccountItem;
  bank: ReturnType<typeof useAdminBankAccounts>;
  onReject: () => void;
}) {
  const at = splitDateTime(account.createdAt);
  const busy = bank.pendingId !== null;
  const action = bank.pendingId === account.id ? bank.pendingAction : null;
  return (
    <tr className="hover:bg-stone-50/70">
      <td className={`${CELL} whitespace-nowrap tabular-nums`}>
        <div className="font-medium text-stone-900">{at.time}</div>
        <div className="mt-0.5 text-xs text-stone-500">{at.date}</div>
      </td>
      <td className={CELL}>
        <UserLink userId={account.userId} name={account.userName} phone={account.userPhoneNumber} />
      </td>
      <td className={CELL}>
        <PayoutAccountCell
          payout={account}
          reveal={{
            revealed: bank.revealed,
            revealingId: bank.pendingAction === 'reveal' ? bank.pendingId : null,
            error: null,
            reveal: async (id) => bank.reveal(id),
          }}
        />
      </td>
      <td className={`${CELL} text-right`}>
        <div className="inline-flex gap-2">
          <LoadingButton
            loading={action === 'reject'}
            type="button"
            disabled={busy}
            onClick={onReject}
            className={`${BUTTON} text-admin-red-text border border-stone-300 bg-white hover:bg-stone-50`}
          >
            Từ chối
          </LoadingButton>
          <LoadingButton
            loading={action === 'verify'}
            type="button"
            disabled={busy}
            onClick={() => void bank.act(account.id, 'verify')}
            className={`${BUTTON} bg-primary text-white hover:opacity-90`}
          >
            Duyệt
          </LoadingButton>
        </div>
      </td>
    </tr>
  );
}
