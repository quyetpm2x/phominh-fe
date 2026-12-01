import { cn } from '@pho-minh/ui';

import type { UserActivityOverview } from '@/hooks/useUserActivityOverview';
import { cellNumber, heatLegend, heatLevel, WEEKDAY_SHORT } from '@/lib/user-activity-format';

const LEVEL = [
  'bg-stone-100',
  'bg-primary-soft-200',
  'bg-[#E0839F]',
  'bg-[#C24366]',
  'bg-[#881144]',
];
const WEEKDAY_LONG = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

// Chữ trên ô: 2 mức đậm nhất dùng chữ trắng, còn lại chữ tối.
const TEXT = ['', 'text-stone-800', 'text-stone-900', 'text-white', 'text-white'];

// Bản đồ nhiệt lượt mở app theo thứ × giờ (giờ VN): biết lúc nào nên gửi thông báo / đăng bài khởi động. Mỗi ô ghi số lượt
// (ô 0 để trống cho đỡ rối); chú giải ghi khoảng số của từng mức màu.
export function ActivityHeatmap({ cells }: { cells: UserActivityOverview['heatmap'] }) {
  const max = Math.max(0, ...cells.map((c) => c.count));
  const peak = cells.reduce<(typeof cells)[number] | undefined>(
    (best, c) => (!best || c.count > best.count ? c : best),
    undefined,
  );
  return (
    <div>
      {peak && peak.count > 0 ? (
        <p className="mb-3 text-xs text-stone-600">
          Đông nhất:{' '}
          <span className="font-semibold text-stone-900">
            {WEEKDAY_LONG[peak.weekday - 1]}, {peak.hour}h–{peak.hour + 1}h
          </span>{' '}
          ({peak.count.toLocaleString('vi-VN')} lượt)
        </p>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[48rem] table-fixed border-separate border-spacing-[3px] text-xs">
          <caption className="sr-only">Lượt mở app theo thứ trong tuần và giờ trong ngày</caption>
          <thead>
            <tr>
              <th scope="col" className="w-9">
                <span className="sr-only">Thứ</span>
              </th>
              {Array.from({ length: 24 }, (_, hour) => (
                <th
                  key={hour}
                  scope="col"
                  className="whitespace-nowrap pb-1 text-center text-[11px] font-normal tabular-nums text-stone-600"
                >
                  {hour}h
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {WEEKDAY_SHORT.map((label, row) => (
              <HeatRow
                key={label}
                label={label}
                row={row}
                cells={cells.slice(row * 24, row * 24 + 24)}
                max={max}
              />
            ))}
          </tbody>
        </table>
      </div>
      <Legend max={max} />
    </div>
  );
}

function HeatRow(props: {
  label: string;
  row: number;
  cells: UserActivityOverview['heatmap'];
  max: number;
}) {
  return (
    <tr>
      <th scope="row" className="pr-1 text-left font-normal text-stone-600">
        {props.label}
      </th>
      {props.cells.map((cell) => {
        const level = heatLevel(cell.count, props.max);
        return (
          <td
            key={cell.hour}
            title={`${WEEKDAY_LONG[props.row]} ${cell.hour}h–${cell.hour + 1}h: ${cell.count.toLocaleString('vi-VN')} lượt`}
            className={cn(
              'h-8 rounded-[4px] text-center text-[11px] font-medium tabular-nums',
              LEVEL[level],
              TEXT[level],
            )}
          >
            {cell.count > 0 ? cellNumber(cell.count) : <span className="sr-only">0</span>}
          </td>
        );
      })}
    </tr>
  );
}

/** Chú giải: ô màu kèm khoảng số lượt của từng mức (vd 1–3, 4–6…), đơn vị ghi rõ. */
function Legend({ max }: { max: number }) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-xs text-stone-700">
      <span className="text-stone-600">Lượt mở app mỗi giờ:</span>
      {heatLegend(max).map((item) => (
        <span key={item.level} className="flex items-center gap-1.5 tabular-nums">
          <span aria-hidden="true" className={cn('size-3.5 rounded-[3px]', LEVEL[item.level])} />
          {item.label}
        </span>
      ))}
    </div>
  );
}
