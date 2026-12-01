'use client';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { PayoutAccountCell } from '@/components/payout-account-cell';
import { Pill } from '@/components/pill';
import type { AdminPayoutItem } from '@/hooks/useAdminPayouts';
import { useCachedQuery } from '@/hooks/useCachedQuery';
import { usePayoutAccountReveal } from '@/hooks/usePayoutAccountReveal';
import { formatVnd as vnd } from '@/lib/payout-display';
import {
  PAYOUT_SOURCE_LABEL,
  PAYOUT_STATUS_LABEL,
  fetchedAtLabel,
  summarizePayouts,
  type PayoutStatus,
  userPayoutsPath,
} from '@/lib/payout-list';
import type { Tone } from '@/lib/types';

const TONE: Record<PayoutStatus, Tone> = {
  pending: 'warn',
  processing: 'neutral',
  success: 'ok',
  failed: 'bad',
};
const TH = 'px-3 py-2 font-semibold';
const TD = 'px-3 py-2.5 align-top';
const date = (value: string) =>
  new Date(value).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

// Tab "Rút tiền" trong modal hồ sơ: tổng đã nhận / đang chờ / thất bại + từng yêu cầu, mới nhất trước — để soát người
// này trước khi duyệt chi. Lấy từ cache, chỉ tải lại khi bấm Tải lại.
export function UserPayoutsPanel({ userId }: { userId: string }) {
  const { data, error, loading, refreshing, fetchedAt, reload } = useCachedQuery<AdminPayoutItem[]>(
    userPayoutsPath(userId),
  );
  if (loading) return <AdminSkeleton rows={3} compact />;
  const list = [...(data ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const summary = summarizePayouts(list);
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 text-xs text-stone-600">
        <span>
          {summary.firstSuccessAt
            ? `Nhận tiền lần đầu ${date(summary.firstSuccessAt)}`
            : 'Chưa nhận tiền thành công lần nào'}
        </span>
        <span className="flex items-center gap-2">
          {fetchedAt ? fetchedAtLabel(fetchedAt) : null}
          <button
            type="button"
            onClick={() => void reload()}
            disabled={refreshing}
            className="rounded-md border border-stone-300 bg-white px-2 py-1 text-stone-700 hover:bg-stone-50 disabled:opacity-50"
          >
            {refreshing ? 'Đang tải…' : 'Tải lại'}
          </button>
        </span>
      </div>
      <AdminError message={error} />
      <dl className="grid grid-cols-3 overflow-hidden rounded-lg border border-stone-200">
        <SummaryCell label="Đã nhận" value={summary.paid} />
        <SummaryCell label="Đang chờ / xử lý" value={summary.open} />
        <SummaryCell label="Thất bại" value={summary.failed} />
      </dl>
      <PayoutHistory list={list} />
    </section>
  );
}

function SummaryCell({
  label,
  value,
}: {
  label: string;
  value: { count: number; amount: number };
}) {
  return (
    <div className="-ml-px border-l border-stone-200 px-4 py-3">
      <dt className="text-xs text-stone-600">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold tabular-nums text-stone-900">
        {vnd(value.amount)}
      </dd>
      <dd className="text-xs text-stone-500">{value.count} yêu cầu</dd>
    </div>
  );
}

function PayoutHistory({ list }: { list: AdminPayoutItem[] }) {
  const reveal = usePayoutAccountReveal();
  if (list.length === 0)
    return (
      <p className="rounded-lg border border-dashed border-stone-300 py-6 text-center text-sm text-stone-600">
        Người này chưa có yêu cầu rút tiền nào.
      </p>
    );
  return (
    <div className="overflow-hidden rounded-lg border border-stone-200">
      <AdminError message={reveal.error} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50/80 text-xs text-stone-600">
            <tr>
              <th scope="col" className={`${TH} w-32`}>
                Gửi lúc
              </th>
              <th scope="col" className={`${TH} text-right`}>
                Số tiền
              </th>
              <th scope="col" className={TH}>
                Tài khoản nhận
              </th>
              <th scope="col" className={TH}>
                Trạng thái
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {list.map((item) => (
              <tr key={item.id}>
                <td className={`${TD} whitespace-nowrap text-xs tabular-nums text-stone-600`}>
                  {date(item.createdAt)}
                </td>
                <td className={`${TD} whitespace-nowrap text-right`}>
                  <div className="font-semibold tabular-nums text-stone-900">
                    {vnd(item.amount)}
                  </div>
                  <div className="text-xs text-stone-500">
                    {PAYOUT_SOURCE_LABEL[item.source] ?? item.source}
                  </div>
                </td>
                <td className={TD}>
                  <PayoutAccountCell payout={item} reveal={reveal} />
                </td>
                <td className={TD}>
                  <Pill tone={TONE[item.status]}>{PAYOUT_STATUS_LABEL[item.status]}</Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
