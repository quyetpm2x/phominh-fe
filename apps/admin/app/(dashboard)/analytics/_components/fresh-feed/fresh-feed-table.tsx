import type { FreshFeedDay } from './types';

import { formatPercent, longDay } from '@/lib/fresh-feed';

const fmt = (n: number) => n.toLocaleString('vi-VN');

// Bảng theo ngày (mới nhất trước) — cùng số liệu với biểu đồ, đọc được không cần rê chuột. Mặc định thu gọn.
export function FreshFeedTable({ days }: { days: FreshFeedDay[] }) {
  return (
    <details className="group border-t border-stone-200">
      <summary className="text-primary cursor-pointer list-none px-5 py-3 text-sm font-semibold hover:underline">
        <span className="group-open:hidden">Xem bảng theo ngày</span>
        <span className="hidden group-open:inline">Ẩn bảng theo ngày</span>
      </summary>
      <div className="max-h-96 overflow-y-auto border-t border-stone-200">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-white text-xs font-semibold text-stone-600">
            <tr className="border-b border-stone-200">
              <th scope="col" className="px-5 py-2 font-semibold">
                Ngày
              </th>
              <th scope="col" className="px-5 py-2 text-right font-semibold">
                Thấy bài mới
              </th>
              <th scope="col" className="px-5 py-2 text-right font-semibold">
                Lượt mở app
              </th>
              <th scope="col" className="px-5 py-2 text-right font-semibold">
                Tỉ lệ
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 tabular-nums">
            {[...days].reverse().map((day) => (
              <tr key={day.day}>
                <th scope="row" className="px-5 py-2 font-normal text-stone-800">
                  {longDay(day.day)}
                </th>
                <td className="px-5 py-2 text-right">{fmt(day.hits)}</td>
                <td className="px-5 py-2 text-right">{fmt(day.total)}</td>
                <td className="px-5 py-2 text-right font-semibold text-stone-900">
                  {formatPercent(day.percent)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
