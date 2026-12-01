'use client';

import * as React from 'react';

import { LoadingButton } from '@/components/admin-loading';
import type { AdminPayoutItem } from '@/hooks/useAdminPayouts';
import type { PayoutAccountReveal } from '@/hooks/usePayoutAccountReveal';
import { bankName, groupAccountNumber } from '@/lib/payout-display';

// Ô "Tài khoản nhận": ngân hàng, số tài khoản (che 4 số cuối, bấm "Hiện" để xem đủ — có ghi nhật ký), tên chủ tài khoản.
// Số đã hiện thì bấm vào để sao chép, đối chiếu với ngân hàng trước khi chi.
export function PayoutAccountCell({
  payout,
  reveal,
}: {
  payout: Pick<AdminPayoutItem, 'id' | 'bankCode' | 'accountNumberMasked' | 'accountHolderName'>;
  reveal: PayoutAccountReveal;
}) {
  const full = reveal.revealed[payout.id];
  // Tài khoản ngân hàng đã xoá cùng tài khoản người dùng (dữ liệu cá nhân) — lệnh rút chỉ còn số tiền, trạng thái.
  if (!payout.bankCode)
    return <span className="text-xs italic text-stone-500">Đã xoá cùng tài khoản</span>;
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <span className="font-medium text-stone-900">{bankName(payout.bankCode)}</span>
        {full ? (
          <CopyNumber value={full} />
        ) : (
          <>
            <span className="font-mono text-[0.8rem] tabular-nums text-stone-700">
              {payout.accountNumberMasked}
            </span>
            <LoadingButton
              type="button"
              loading={reveal.revealingId === payout.id}
              disabled={reveal.revealingId !== null}
              onClick={() => void reveal.reveal(payout.id)}
              title="Xem số tài khoản đầy đủ (ghi vào nhật ký thao tác)"
              className="text-primary rounded px-1 text-xs font-medium underline-offset-2 hover:underline disabled:opacity-50"
            >
              Hiện
            </LoadingButton>
          </>
        )}
      </div>
      <div className="mt-0.5 truncate text-xs uppercase tracking-wide text-stone-600">
        {payout.accountHolderName}
      </div>
    </div>
  );
}

function CopyNumber({ value }: { value: string }) {
  const [copied, setCopied] = React.useState(false);
  const copy = () =>
    void navigator.clipboard?.writeText(value.replace(/\s+/g, '')).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  return (
    <button
      type="button"
      onClick={copy}
      title="Bấm để sao chép số tài khoản"
      className="rounded-md bg-stone-50 px-1.5 py-0.5 font-mono text-[0.8rem] tabular-nums text-stone-900 ring-1 ring-inset ring-stone-200 hover:bg-white hover:ring-stone-300"
    >
      {groupAccountNumber(value)}
      <span className="ml-1.5 font-sans text-[0.7rem] text-stone-500">
        {copied ? 'Đã chép' : 'Chép'}
      </span>
    </button>
  );
}
