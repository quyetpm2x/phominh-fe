'use client';

import Link from 'next/link';
import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { AdminSelect } from '@/components/admin-select';
import { Pill } from '@/components/pill';
import { useWorkQueues, type WorkQueue } from '@/hooks/useWorkQueues';
import { screenHref } from '@/lib/nav';
import { screenName } from '@/lib/screens';
import type { Tone } from '@/lib/types';
import { sortQueues, type QueueFilter, type QueueSort } from '@/lib/work-queue-sort';

const SORTS: { value: QueueSort; label: string }[] = [
  { value: 'oldest', label: 'Chờ lâu nhất trước' },
  { value: 'count', label: 'Nhiều việc nhất trước' },
  { value: 'id', label: 'Theo mã màn hình' },
];
const FILTERS: { value: QueueFilter; label: string }[] = [
  { value: 'all', label: 'Mọi hàng đợi' },
  { value: 'pending', label: 'Chỉ mục đang chờ' },
];

function waitingText(oldestAt: string | null): string {
  if (!oldestAt) return 'Không có việc chờ';
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(oldestAt).getTime()) / 60000));
  if (minutes < 60) return `Cũ nhất ${minutes} phút`;
  if (minutes < 1440) return `Cũ nhất ${Math.floor(minutes / 60)} giờ`;
  return `Cũ nhất ${Math.floor(minutes / 1440)} ngày`;
}

function queueTone(queue: WorkQueue): Tone {
  return queue.count === 0 ? 'ok' : 'warn';
}

// Hàng đợi cần xử lý (hàng riêng trên A2): số việc chờ + việc cũ nhất đã chờ bao lâu, bấm để tới màn xử lý. Lọc "chỉ mục
// đang chờ" và sắp xếp (chờ lâu nhất / nhiều việc nhất / theo mã) làm ngay trên client — danh sách chỉ vài mục.
export function QueueList() {
  const { data, error } = useWorkQueues();
  const [sort, setSort] = React.useState<QueueSort>('oldest');
  const [filter, setFilter] = React.useState<QueueFilter>('all');
  const visible = React.useMemo(
    () => (data ? sortQueues(data, sort, filter) : null),
    [data, sort, filter],
  );

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">Hàng đợi cần xử lý</h2>
        <div className={data?.length ? 'flex flex-wrap gap-2' : 'hidden'}>
          <AdminSelect
            size="sm"
            ariaLabel="Lọc hàng đợi"
            className="w-44"
            value={filter}
            onChange={(value) => setFilter(value as QueueFilter)}
            options={FILTERS}
          />
          <AdminSelect
            size="sm"
            ariaLabel="Sắp xếp hàng đợi"
            className="w-52"
            value={sort}
            onChange={(value) => setSort(value as QueueSort)}
            options={SORTS}
          />
        </div>
      </div>
      <AdminError message={error} />
      {!data && !error ? <AdminSkeleton rows={2} compact /> : null}
      {visible?.length === 0 ? (
        <p className="mt-3 text-sm text-stone-600">
          {data?.length
            ? 'Không còn việc nào đang chờ.'
            : 'Không có hàng đợi nào thuộc quyền của bạn.'}
        </p>
      ) : null}
      <ul className="mt-3 grid gap-x-4 sm:grid-cols-2 xl:grid-cols-3">
        {(visible ?? []).map((queue) => (
          <li key={queue.id} className="border-b border-stone-100">
            <QueueRow queue={queue} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function QueueRow({ queue }: { queue: WorkQueue }) {
  return (
    <Link
      href={screenHref(queue.id)}
      className="-mx-2 flex items-center gap-2.5 rounded-md px-2 py-2.5 hover:bg-stone-50"
    >
      <span className="w-6 flex-none font-mono text-xs text-stone-600">{queue.id}</span>
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-sm leading-snug">{screenName(queue.id)}</span>
        <span className="text-xs text-stone-600">{waitingText(queue.oldestAt)}</span>
      </span>
      <Pill tone={queueTone(queue)} className="tabular-nums">
        {queue.count.toLocaleString('vi-VN')}
        <span className="sr-only"> việc đang chờ</span>
      </Pill>
    </Link>
  );
}
