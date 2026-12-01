'use client';

import { PayoutRow } from './payout-row';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { useConfirm } from '@/components/confirm-dialog';
import { ConsequenceList } from '@/components/consequence-list';
import type { AdminPayoutItem } from '@/hooks/useAdminPayouts';
import { usePayoutAccountReveal } from '@/hooks/usePayoutAccountReveal';
import { bankName, formatVnd } from '@/lib/payout-display';

const HEADERS = ['Gửi lúc', 'Người nhận', 'Số tiền', 'Tài khoản nhận', 'Trạng thái'];
const TH = 'px-4 py-2.5 text-xs font-semibold text-stone-600';

// Bảng yêu cầu rút tiền: mỗi dòng đủ thông tin để đối chiếu trước khi chi — ai nhận, bao nhiêu, vào ngân hàng / số tài
// khoản / tên chủ nào, vì sao bắt buộc soát kỹ. Chi tiền thật nên luôn hỏi lại trước khi gọi cổng chi hộ.
export function PayoutsTable({
  canProcess,
  payouts,
  pendingId,
  onProcess,
}: {
  canProcess: boolean;
  payouts: AdminPayoutItem[] | null;
  pendingId: string | null;
  onProcess: (id: string) => void;
}) {
  const [confirm, confirmDialog] = useConfirm();
  const reveal = usePayoutAccountReveal();
  if (payouts === null) return <AdminSkeleton />;
  if (payouts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-stone-300 bg-white/60 p-10 text-center text-sm text-stone-600">
        Không có yêu cầu rút tiền nào khớp bộ lọc.
      </div>
    );
  }
  const showAction = canProcess && payouts.some((p) => p.status === 'pending');
  const ask = (p: AdminPayoutItem) =>
    void confirm(confirmPayout(p)).then((ok) => ok && onProcess(p.id));
  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <AdminError message={reveal.error} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <TableHead showAction={showAction} />
          <tbody className="divide-y divide-stone-100">
            {payouts.map((p) => (
              <PayoutRow
                key={p.id}
                payout={p}
                reveal={reveal}
                showAction={showAction}
                canProcess={canProcess && p.status === 'pending'}
                pending={pendingId === p.id}
                onProcess={() => ask(p)}
              />
            ))}
          </tbody>
        </table>
      </div>
      <TableFooter payouts={payouts} />
      {confirmDialog}
    </div>
  );
}

function TableHead({ showAction }: { showAction: boolean }) {
  return (
    <thead className="border-b border-stone-200 bg-stone-50/80">
      <tr>
        {HEADERS.map((label) => (
          <th key={label} scope="col" className={label === 'Số tiền' ? `${TH} text-right` : TH}>
            {label}
          </th>
        ))}
        {showAction ? (
          <th scope="col" className={TH}>
            <span className="sr-only">Thao tác</span>
          </th>
        ) : null}
      </tr>
    </thead>
  );
}

function TableFooter({ payouts }: { payouts: AdminPayoutItem[] }) {
  const total = payouts.reduce((sum, p) => sum + p.amount, 0);
  return (
    <div className="flex justify-between border-t border-stone-200 bg-stone-50/60 px-4 py-2.5 text-xs text-stone-600">
      <span>{payouts.length} yêu cầu</span>
      <span>
        Tổng <span className="font-semibold tabular-nums text-stone-900">{formatVnd(total)}</span>
      </span>
    </div>
  );
}

function confirmPayout(p: AdminPayoutItem) {
  const amount = formatVnd(p.amount);
  return {
    title: `Chi ${amount} cho ${p.userName}?`,
    description: (
      <ConsequenceList
        items={[
          `Người nhận: ${p.userName} (${p.userPhoneNumber ?? '—'}).`,
          `Vào ${p.bankCode ? bankName(p.bankCode) : '—'} ${p.accountNumberMasked ?? ''} — ${p.accountHolderName ?? '—'}.`,
          'Tiền sẽ chuyển thật, không hoàn tác được.',
        ]}
      />
    ),
    confirmLabel: `Chi ${amount}`,
    tone: 'danger' as const,
  };
}
