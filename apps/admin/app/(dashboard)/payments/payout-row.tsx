'use client';

import { UserLink } from './user-link';

import { LoadingButton } from '@/components/admin-loading';
import { PayoutAccountCell } from '@/components/payout-account-cell';
import { Pill } from '@/components/pill';
import type { AdminPayoutItem, PayoutStatus } from '@/hooks/useAdminPayouts';
import type { PayoutAccountReveal } from '@/hooks/usePayoutAccountReveal';
import { formatVnd } from '@/lib/number-format';
import { manualReviewReasons, splitDateTime } from '@/lib/payout-display';
import { PAYOUT_SOURCE_LABEL, PAYOUT_STATUS_LABEL } from '@/lib/payout-list';
import type { Tone } from '@/lib/types';

export const STATUS_TONE: Record<PayoutStatus, Tone> = {
  pending: 'warn',
  processing: 'neutral',
  success: 'ok',
  failed: 'bad',
};
const CELL = 'px-4 py-3.5 align-top';

export function PayoutRow({
  payout,
  reveal,
  showAction,
  canProcess,
  pending,
  onProcess,
}: {
  payout: AdminPayoutItem;
  reveal: PayoutAccountReveal;
  showAction: boolean;
  canProcess: boolean;
  pending: boolean;
  onProcess: () => void;
}) {
  const at = splitDateTime(payout.createdAt);
  return (
    <tr className="hover:bg-stone-50/70">
      <td className={`${CELL} whitespace-nowrap tabular-nums`}>
        <div className="font-medium text-stone-900">{at.time}</div>
        <div className="mt-0.5 text-xs text-stone-500">{at.date}</div>
      </td>
      <td className={CELL}>
        <UserLink userId={payout.userId} name={payout.userName} phone={payout.userPhoneNumber} />
      </td>
      <td className={`${CELL} whitespace-nowrap text-right`}>
        <div className="font-semibold tabular-nums text-stone-900">{formatVnd(payout.amount)}</div>
        <div className="mt-0.5 text-xs text-stone-500">
          {PAYOUT_SOURCE_LABEL[payout.source] ?? payout.source}
        </div>
      </td>
      <td className={CELL}>
        <PayoutAccountCell payout={payout} reveal={reveal} />
      </td>
      <td className={CELL}>
        <StatusCell payout={payout} />
      </td>
      {showAction ? (
        <td className={`${CELL} text-right`}>
          {canProcess ? (
            <LoadingButton
              loading={pending}
              type="button"
              disabled={pending}
              onClick={onProcess}
              className="bg-primary whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {pending ? 'Đang chi…' : 'Duyệt & chi'}
            </LoadingButton>
          ) : null}
        </td>
      ) : null}
    </tr>
  );
}

function StatusCell({ payout }: { payout: AdminPayoutItem }) {
  const reasons = payout.status === 'pending' ? manualReviewReasons(payout) : [];
  return (
    <div className="flex flex-col items-start gap-1.5">
      <Pill tone={STATUS_TONE[payout.status]}>{PAYOUT_STATUS_LABEL[payout.status]}</Pill>
      {reasons.length ? (
        <span
          title="Bắt buộc soát kỹ trước khi chi: lần rút đầu tiên hoặc từ 2 triệu trở lên"
          className="text-admin-red-text text-xs font-medium"
        >
          Soát kỹ: {reasons.join(' · ')}
        </span>
      ) : null}
      {payout.providerTransactionId ? (
        <span className="font-mono text-[0.7rem] text-stone-500">
          GD {payout.providerTransactionId}
        </span>
      ) : null}
    </div>
  );
}
