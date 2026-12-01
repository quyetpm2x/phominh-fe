'use client';

import * as React from 'react';

import { ReportPanel } from '../report-panel';

import { ActualCostDialog } from './actual-cost-dialog';

import type { ActualCostRow } from '@/hooks/useCostEstimate';
import { formatVnd } from '@/lib/analytics-format';
import { currentVnMonth, monthLabel, sortMonthsDesc } from '@/lib/cost-format';

const COLUMNS = ['SMS', 'Lưu trữ', 'Bản đồ', 'Tổng', 'Người hoạt động', 'Mỗi người'];
const CELL = 'px-5 py-3';

// Chi phí thật admin nhập từ hoá đơn hằng tháng (khác phần ước tính phía trên). Nhập / sửa qua hộp thoại.
export function ActualCosts({ rows, onSaved }: { rows: ActualCostRow[]; onSaved: () => void }) {
  const [editing, setEditing] = React.useState<string | null>(null);
  const open = (month = currentVnMonth()) => setEditing(month);
  return (
    <ReportPanel
      title="Chi phí thực theo hoá đơn"
      description="Số trên hoá đơn từng tháng, để đối chiếu với phần ước tính."
      aside={
        rows.length > 0 ? (
          <button
            type="button"
            onClick={() => open()}
            className="bg-primary hover:bg-admin-wine-dark rounded-lg px-3.5 py-2 text-sm font-semibold text-white"
          >
            Nhập hoá đơn tháng
          </button>
        ) : null
      }
      flush
    >
      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 border-t border-stone-200 px-5 py-10 text-center">
          <p className="max-w-sm text-sm text-stone-600">
            Chưa nhập hoá đơn tháng nào. Nhập số SMS, lưu trữ ảnh và bản đồ của tháng để biết chi
            phí thật trên mỗi người hoạt động.
          </p>
          <button
            type="button"
            onClick={() => open()}
            className="bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2 text-sm font-semibold text-white"
          >
            Nhập hoá đơn tháng
          </button>
        </div>
      ) : (
        <CostTable rows={sortMonthsDesc(rows)} onEdit={open} />
      )}
      {editing ? (
        <ActualCostDialog
          initialMonth={editing}
          rows={rows}
          onClose={() => setEditing(null)}
          onSaved={onSaved}
        />
      ) : null}
    </ReportPanel>
  );
}

function CostTable({ rows, onEdit }: { rows: ActualCostRow[]; onEdit: (month: string) => void }) {
  return (
    <div className="overflow-x-auto border-t border-stone-200">
      <table className="w-full min-w-[46rem] text-sm tabular-nums">
        <thead className="bg-stone-25 border-b border-stone-200 text-xs text-stone-600">
          <tr className="text-right">
            <th scope="col" className="px-5 py-2.5 text-left font-semibold">
              Tháng
            </th>
            {COLUMNS.map((label) => (
              <th key={label} scope="col" className="px-5 py-2.5 font-semibold">
                {label}
              </th>
            ))}
            <th scope="col" className="px-5 py-2.5">
              <span className="sr-only">Thao tác</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 text-right text-stone-700">
          {rows.map((row) => (
            <tr key={row.month} className="hover:bg-stone-25 transition-colors">
              <th scope="row" className={`${CELL} text-left font-semibold text-stone-900`}>
                {monthLabel(row.month)}
              </th>
              <td className={CELL}>{formatVnd(row.sms)}</td>
              <td className={CELL}>{formatVnd(row.storage)}</td>
              <td className={CELL}>{formatVnd(row.maps)}</td>
              <td className={`${CELL} font-semibold text-stone-900`}>{formatVnd(row.total)}</td>
              <td className={CELL}>{row.activeUsers.toLocaleString('vi-VN')}</td>
              <td className={CELL}>
                {row.costPerActiveUser === null ? '—' : formatVnd(row.costPerActiveUser)}
              </td>
              <td className={`${CELL} w-px`}>
                <button
                  type="button"
                  onClick={() => onEdit(row.month)}
                  aria-label={`Sửa chi phí ${monthLabel(row.month).toLowerCase()}`}
                  className="text-primary rounded-md px-2 py-1 text-xs font-medium hover:bg-stone-100"
                >
                  Sửa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
