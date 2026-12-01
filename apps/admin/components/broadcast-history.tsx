'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { PaginationControls } from '@/components/pagination-controls';
import { useAdminResource } from '@/hooks/useAdminResource';
import {
  audienceLabel,
  anySending,
  deliveryState,
  readRate,
  type BroadcastHistoryItem,
} from '@/lib/broadcast-history';

const num = (value: number) => value.toLocaleString('vi-VN');
const when = (iso: string) =>
  new Date(iso).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

interface Page {
  items: BroadcastHistoryItem[];
  total: number;
  page: number;
  pageSize: number;
}

const STATE = {
  done: { label: 'Đã gửi đủ', tone: 'text-emerald-700' },
  sending: { label: 'Đang gửi…', tone: 'text-stone-600' },
  failed: { label: 'Có người lỗi', tone: 'text-red-700' },
  short: { label: 'Bị ngắt (đợt cũ)', tone: 'text-amber-700' },
} as const;

const REFRESH_MS = 5_000;

// Lịch sử thông báo hàng loạt (mới nhất trước, 20 / trang): ai gửi, gửi tới ai, nội dung, bao nhiêu người đã nhận / đã
// đọc. `refreshKey` đổi (vừa gửi xong) thì tải lại để đợt mới hiện ngay đầu bảng.
export function BroadcastHistory({ refreshKey }: { refreshKey: number }) {
  const [page, setPage] = React.useState(1);
  const { data, error, loading, reload } = useAdminResource<Page>(
    `/api/admin/broadcasts?page=${page}`,
  );
  React.useEffect(() => {
    if (refreshKey > 0) void reload();
  }, [refreshKey, reload]);
  // Có đợt đang gửi → tải lại mỗi 5 giây để thấy tiến độ; xong hết thì thôi.
  const sending = data ? anySending(data.items) : false;
  React.useEffect(() => {
    if (!sending) return;
    const timer = window.setInterval(() => void reload(), REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [sending, reload]);
  return (
    <section
      aria-labelledby="broadcast-history-title"
      className="rounded-xl border border-stone-200 bg-white shadow-sm"
    >
      <header className="px-5 pt-4">
        <h2 id="broadcast-history-title" className="text-base font-semibold text-stone-900">
          Lịch sử đã gửi
        </h2>
        <p className="mt-0.5 text-xs text-stone-600">
          Gửi qua hàng đợi: tắt / khởi động lại backend vẫn gửi tiếp, lỗi tự thử lại 3 lần. Đã đọc
          tính trên số đã nhận.
        </p>
      </header>
      <AdminError message={error} className="m-5" />
      {!data && loading ? (
        <div className="p-5">
          <AdminSkeleton rows={3} compact />
        </div>
      ) : null}
      {data && data.items.length === 0 ? (
        <p className="px-5 py-6 text-sm text-stone-600">Chưa gửi thông báo hàng loạt nào.</p>
      ) : null}
      {data && data.items.length > 0 ? (
        <div className="px-5 pb-4 pt-3">
          <HistoryTable items={data.items} />
          <PaginationControls
            page={data.page}
            totalPages={Math.max(1, Math.ceil(data.total / data.pageSize))}
            total={data.total}
            unit="lần gửi"
            loading={loading}
            onChange={setPage}
          />
        </div>
      ) : null}
    </section>
  );
}

function HistoryTable({ items }: { items: BroadcastHistoryItem[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[46rem] text-left text-sm">
        <thead className="text-xs text-stone-600">
          <tr className="border-b border-stone-200">
            <th scope="col" className="py-2 pr-3 font-medium">
              Gửi lúc
            </th>
            <th scope="col" className="py-2 pr-3 font-medium">
              Nội dung
            </th>
            <th scope="col" className="py-2 pr-3 font-medium">
              Gửi tới
            </th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">
              Đã nhận
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              Đã đọc
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <HistoryRow key={item.id} item={item} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HistoryRow({ item }: { item: BroadcastHistoryItem }) {
  const state = STATE[deliveryState(item)];
  const rate = readRate(item);
  return (
    <tr className="border-b border-stone-100 align-top last:border-0">
      <td className="whitespace-nowrap py-2.5 pr-3 tabular-nums text-stone-700">
        {when(item.sentAt)}
        <span className="block text-xs text-stone-500">{item.adminName}</span>
      </td>
      <td className="max-w-[24rem] py-2.5 pr-3">
        <span className="block font-semibold text-stone-900">{item.title}</span>
        <span className="line-clamp-2 text-xs text-stone-600" title={item.body}>
          {item.body}
        </span>
      </td>
      <td className="py-2.5 pr-3 text-stone-700">{audienceLabel(item)}</td>
      <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums">
        <span className="text-stone-900">
          {num(item.delivered)} / {num(item.recipients)}
        </span>
        <span className={cn('block text-xs', state.tone)}>
          {state.label}
          {item.failed > 0 ? ` · ${num(item.failed)} lỗi` : ''}
        </span>
        {!item.finished ? (
          <Progress value={item.delivered + item.failed} max={item.recipients} />
        ) : null}
      </td>
      <td className="whitespace-nowrap py-2.5 text-right tabular-nums text-stone-900">
        {rate === null ? '—' : `${rate}%`}
        <span className="block text-xs text-stone-500">{num(item.read)} người</span>
      </td>
    </tr>
  );
}

function Progress({ value, max }: { value: number; max: number }) {
  return (
    <span
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label="Tiến độ gửi"
      className="ml-auto mt-1 block h-1 w-24 overflow-hidden rounded-full bg-stone-100"
    >
      <span
        className="block h-full rounded-full bg-[#b5305a] transition-[width] duration-500"
        style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }}
      />
    </span>
  );
}
