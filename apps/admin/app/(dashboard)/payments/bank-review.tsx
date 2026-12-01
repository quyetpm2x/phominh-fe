'use client';

import { useState } from 'react';

import { BankRow } from './bank-row';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, SkeletonBlock } from '@/components/admin-loading';
import { useConfirm } from '@/components/confirm-dialog';
import { ConsequenceList } from '@/components/consequence-list';
import { SearchInput } from '@/components/search-input';
import type { AdminBankAccountItem, useAdminBankAccounts } from '@/hooks/useAdminBankAccounts';
import { bankName, matchesBankSearch } from '@/lib/payout-display';

const HEADERS = ['Gửi lúc', 'Người dùng', 'Tài khoản liên kết'];
const TH = 'px-4 py-2.5 text-xs font-semibold text-stone-600';

// Duyệt tài khoản ngân hàng user liên kết: đối chiếu số tài khoản và tên chủ tài khoản với ngân hàng rồi duyệt hoặc từ chối.
// Từ chối = xoá liên kết và báo user nhập lại. Mỗi lần xem số đầy đủ đều ghi nhật ký.
export function BankReview({ bank }: { bank: ReturnType<typeof useAdminBankAccounts> }) {
  const { accounts, error } = bank;
  const [confirm, confirmDialog] = useConfirm();
  const [query, setQuery] = useState('');
  if (accounts === null && !error) {
    return (
      <section className="mb-8">
        <BankReviewHeader count={null} query={query} onQuery={setQuery} />
        <AdminSkeleton rows={3} />
      </section>
    );
  }
  const shown = accounts?.filter((account) => matchesBankSearch(account, query)) ?? [];
  const askReject = (account: AdminBankAccountItem) =>
    void confirm(confirmReject(account)).then((ok) => ok && void bank.act(account.id, 'reject'));
  return (
    <section className="mb-8">
      <BankReviewHeader count={accounts?.length ?? 0} query={query} onQuery={setQuery} />
      <AdminError message={error} />
      {shown.length ? (
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50/80">
                <tr>
                  {HEADERS.map((label) => (
                    <th key={label} scope="col" className={TH}>
                      {label}
                    </th>
                  ))}
                  <th scope="col" className={TH}>
                    <span className="sr-only">Thao tác</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {shown.map((account) => (
                  <BankRow
                    key={account.id}
                    account={account}
                    bank={bank}
                    onReject={() => askReject(account)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : error ? null : (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white/60 p-6 text-center text-sm text-stone-600">
          {accounts?.length
            ? 'Không có tài khoản nào khớp từ khoá.'
            : 'Không có tài khoản nào đang chờ duyệt.'}
        </div>
      )}
      {confirmDialog}
    </section>
  );
}

function BankReviewHeader({
  count,
  query,
  onQuery,
}: {
  /** Số tài khoản chờ duyệt; null = đang tải. */
  count: number | null;
  query: string;
  onQuery: (query: string) => void;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-base font-semibold text-stone-900">
        Tài khoản ngân hàng chờ duyệt
        {count === null ? (
          <SkeletonBlock label="" className="h-5 w-7 rounded-full" />
        ) : (
          <span className="bg-primary-soft-100 text-primary rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums">
            {count}
          </span>
        )}
      </h2>
      {count !== null && count > 1 ? (
        <SearchInput
          value={query}
          onSearch={onQuery}
          debounce={0}
          label="Tìm tài khoản ngân hàng chờ duyệt"
          placeholder="Tên, SĐT, chủ tài khoản, ngân hàng…"
          className="max-w-sm"
        />
      ) : null}
    </div>
  );
}

function confirmReject(account: AdminBankAccountItem) {
  return {
    title: `Từ chối tài khoản ngân hàng của ${account.userName}?`,
    description: (
      <ConsequenceList
        items={[
          `${bankName(account.bankCode)} ${account.accountNumberMasked} — ${account.accountHolderName}.`,
          'Liên kết ngân hàng hiện tại bị xoá.',
          'Người dùng phải liên kết lại.',
        ]}
      />
    ),
    confirmLabel: 'Từ chối',
    tone: 'danger' as const,
  };
}
