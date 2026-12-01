'use client';

import { cn } from '@pho-minh/ui';

import { LoadingSpinner } from '@/components/admin-loading';
import { AdminSwitch } from '@/components/admin-switch';
import type { PilotAreaItem } from '@/hooks/usePilotAreas';
import { formatCenter, formatDecimal } from '@/lib/pilot-area-form';

// Bảng so sánh các khu vực thí điểm: mỗi khu 1 dòng, số căn phải để dò theo cột. Bấm tên khu → bản đồ phía trên bay
// tới khu đó; dòng đang chọn / đang sửa được tô nhạt màu chính.

const COLUMNS = ['Khu vực', 'Bán kính', 'Người dùng', 'Bài đăng 30 ngày', 'Mở từ', 'Trạng thái'];
const NUMERIC = new Set(['Bán kính', 'Người dùng', 'Bài đăng 30 ngày']);
const CELL = 'px-5 py-3 align-middle';

export interface AreaTableProps {
  areas: PilotAreaItem[];
  editingId: string | null;
  focusId: string | null;
  togglingId: string | null;
  onEdit: (area: PilotAreaItem) => void;
  onFocus: (area: PilotAreaItem) => void;
  onToggle: (area: PilotAreaItem, next: boolean) => void;
}

export function AreaTable(props: AreaTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[46rem] text-left text-sm">
        <thead className="border-b border-stone-200 text-xs font-semibold text-stone-600">
          <tr>
            {COLUMNS.map((label) => (
              <th
                key={label}
                scope="col"
                className={cn('px-5 py-2.5 font-semibold', NUMERIC.has(label) && 'text-right')}
              >
                {label}
              </th>
            ))}
            <th scope="col" className="px-5 py-2.5">
              <span className="sr-only">Thao tác</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200">
          {props.areas.map((area) => (
            <AreaRow key={area.id} area={area} {...props} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AreaRow(props: AreaTableProps & { area: PilotAreaItem }) {
  const { area, togglingId, onEdit, onToggle } = props;
  const selected = props.focusId === area.id || props.editingId === area.id;
  return (
    <tr
      aria-selected={selected}
      className={cn(
        selected ? 'bg-admin-wine-soft/60' : 'hover:bg-stone-25',
        !area.isActive && 'text-stone-600',
      )}
    >
      <th scope="row" className={cn(CELL, 'font-normal')}>
        <button
          type="button"
          onClick={() => props.onFocus(area)}
          aria-pressed={props.focusId === area.id}
          title="Xem trên bản đồ"
          className={cn(
            'decoration-admin-wine-soft-border text-left font-semibold underline-offset-4 hover:underline',
            area.isActive ? 'text-stone-900' : 'text-stone-700',
          )}
        >
          {area.name}
        </button>
        <div className="mt-0.5 text-xs tabular-nums text-stone-600">Tâm {formatCenter(area)}</div>
      </th>
      <td className={cn(CELL, 'text-right tabular-nums')}>{formatDecimal(area.radiusKm, 2)} km</td>
      <td className={cn(CELL, 'text-right font-semibold tabular-nums')}>
        {area.userCount.toLocaleString('vi-VN')}
      </td>
      <td className={cn(CELL, 'text-right font-semibold tabular-nums')}>
        {area.postCount.toLocaleString('vi-VN')}
      </td>
      <td className={cn(CELL, 'whitespace-nowrap tabular-nums text-stone-700')}>
        {new Date(area.createdAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
      </td>
      <td className={CELL}>
        <StatusSwitch
          area={area}
          toggling={togglingId === area.id}
          onToggle={(next) => onToggle(area, next)}
        />
      </td>
      <td className={cn(CELL, 'text-right')}>
        <button
          type="button"
          onClick={() => onEdit(area)}
          disabled={props.editingId === area.id}
          aria-label={`Sửa khu ${area.name}`}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 disabled:cursor-default disabled:text-stone-600 disabled:hover:bg-transparent"
        >
          Sửa
        </button>
      </td>
    </tr>
  );
}

function StatusSwitch({
  area,
  toggling,
  onToggle,
}: {
  area: PilotAreaItem;
  toggling: boolean;
  onToggle: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <AdminSwitch
        checked={area.isActive}
        label={`Mở khu ${area.name}`}
        disabled={toggling}
        onChange={onToggle}
      />
      {/* Trạng thái ghi bằng chữ, không chỉ dựa vào màu/vị trí của công tắc. */}
      <span
        aria-hidden="true"
        className={cn(
          'whitespace-nowrap text-sm font-medium',
          area.isActive ? 'text-admin-green' : 'text-stone-600',
        )}
      >
        {area.isActive ? 'Đang mở' : 'Đã tắt'}
      </span>
      {toggling ? <LoadingSpinner className="text-stone-600" /> : null}
    </div>
  );
}
