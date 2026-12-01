'use client';

import type { ReactNode } from 'react';

import { ReportPanel } from './report-panel';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { useLatestSnapshots, type LatestSnapshotItem } from '@/hooks/useLatestSnapshots';

export interface SnapshotColumn {
  header: string;
  render: (item: LatestSnapshotItem) => ReactNode;
}

const dateText = (value: string) =>
  new Date(value).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

// Bảng "Theo khu vực" dùng chung cho G2/G3/G4 — 1 dòng/khu thí điểm (+ "Toàn hệ thống"), bản mới nhất do cron tính lúc
// 3h sáng; cột tuỳ trang truyền vào. Số căn phải để so theo cột.
export function SnapshotTable({ columns }: { columns: SnapshotColumn[] }) {
  const { items, error } = useLatestSnapshots();
  return (
    <ReportPanel
      title="Theo khu vực"
      description="Bản tính mới nhất của từng khu thí điểm (cập nhật lúc 3h sáng mỗi ngày)."
      flush
    >
      {error ? (
        <div className="px-5 pb-5">
          <AdminError message={error} className="rounded-lg px-4 py-3 text-sm" />
        </div>
      ) : items === null ? (
        <div className="px-5 pb-5">
          <AdminSkeleton rows={3} compact />
        </div>
      ) : items.length === 0 ? (
        <p className="px-5 pb-6 text-sm text-stone-600">
          Chưa có bản tính nào. Khu vừa tạo sẽ có số từ sáng mai.
        </p>
      ) : (
        <Table items={items} columns={columns} />
      )}
    </ReportPanel>
  );
}

function Table({ items, columns }: { items: LatestSnapshotItem[]; columns: SnapshotColumn[] }) {
  return (
    <div className="overflow-x-auto border-t border-stone-200">
      <table className="w-full text-left text-sm">
        <thead className="text-xs font-semibold text-stone-600">
          <tr className="border-b border-stone-200">
            <th scope="col" className="px-5 py-2.5 font-semibold">
              Khu vực
            </th>
            {columns.map((c) => (
              <th key={c.header} scope="col" className="px-5 py-2.5 text-right font-semibold">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 tabular-nums">
          {items.map((item) => (
            <tr key={item.areaId ?? 'system'} className={item.areaId ? '' : 'bg-stone-50'}>
              <th scope="row" className="px-5 py-3 text-left font-normal">
                <div className="font-semibold text-stone-900">{item.areaName}</div>
                <div className="text-xs text-stone-600">
                  Tính ngày {dateText(item.snapshotDate)}
                </div>
              </th>
              {columns.map((c) => (
                <td key={c.header} className="px-5 py-3 text-right text-stone-900">
                  {c.render(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
