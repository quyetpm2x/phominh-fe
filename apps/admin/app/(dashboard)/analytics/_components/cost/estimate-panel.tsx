import { ReportPanel } from '../report-panel';

import type { CostEstimateReport } from '@/hooks/useCostEstimate';
import { formatVnd } from '@/lib/analytics-format';
import { shareLabel } from '@/lib/cost-format';

// Đậm → nhạt trong dải rượu vang; mục 0đ vẫn có màu ở chú giải nhưng không chiếm chỗ trên thanh.
const SWATCH = ['#881144', '#C24366', '#C7A3A5'];

// Phần ước tính của G8: con số tổng bên trái, cơ cấu (1 thanh xếp chồng + chú giải có tỉ trọng) bên phải.
export function EstimatePanel({ report }: { report: CostEstimateReport }) {
  const total = report.totalCostVnd;
  const parts = [
    { label: 'SMS OTP', value: report.smsCostVnd, note: `${num(report.smsCount)} lượt gửi` },
    {
      label: 'Lưu trữ ảnh (R2)',
      value: report.storageCostVndPerMonth,
      note: `${num(report.imageCount)} ảnh đang lưu · tính theo tháng`,
    },
    { label: 'Vision API', value: report.visionApiCostVnd, note: 'Chưa tích hợp' },
  ];
  return (
    <ReportPanel
      title={`Ước tính · ${report.windowDays} ngày gần nhất`}
      description="Số lượng đếm được nhân đơn giá cấu hình, không phải số trên hoá đơn của nhà cung cấp."
      flush
    >
      <div className="grid border-t border-stone-200 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="border-b border-stone-200 px-5 py-5 lg:border-b-0 lg:border-r">
          <p className="text-sm text-stone-600">Tổng ước tính</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-stone-900">
            {formatVnd(total)}
          </p>
          <dl className="mt-5 space-y-2 text-sm">
            <Fact
              label="Mỗi người hoạt động"
              value={
                report.costPerActiveUserVnd === null ? '—' : formatVnd(report.costPerActiveUserVnd)
              }
            />
            <Fact label="Người hoạt động trong kỳ" value={num(report.activeUsers)} />
          </dl>
        </div>
        <div className="min-w-0 px-5 py-5">
          <h3 className="text-sm font-semibold text-stone-700">Cơ cấu</h3>
          <StackedBar parts={parts} total={total} />
          <BreakdownTable parts={parts} total={total} />
        </div>
      </div>
    </ReportPanel>
  );
}

const num = (value: number) => value.toLocaleString('vi-VN');

type Part = { label: string; value: number; note: string };

function StackedBar({ parts, total }: { parts: Part[]; total: number }) {
  return (
    <div
      aria-hidden="true"
      className="mt-3 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-stone-100"
    >
      {total > 0
        ? parts.map((part, index) =>
            part.value > 0 ? (
              <div
                key={part.label}
                style={{
                  flexGrow: part.value,
                  flexBasis: 0,
                  minWidth: 4,
                  background: SWATCH[index],
                }}
              />
            ) : null,
          )
        : null}
    </div>
  );
}

function BreakdownTable({ parts, total }: { parts: Part[]; total: number }) {
  return (
    <table className="mt-3 w-full text-sm">
      <caption className="sr-only">Cơ cấu chi phí ước tính</caption>
      <tbody className="divide-y divide-stone-100">
        {parts.map((part, index) => (
          <tr key={part.label}>
            <th scope="row" className="py-2.5 pr-3 text-left font-normal">
              <span className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1.5 size-2 flex-none rounded-full"
                  style={{ background: SWATCH[index] }}
                />
                <span>
                  <span className="block text-stone-900">{part.label}</span>
                  <span className="block text-xs text-stone-600">{part.note}</span>
                </span>
              </span>
            </th>
            <td className="w-16 py-2.5 text-right align-top text-xs tabular-nums text-stone-600">
              {shareLabel(part.value, total)}
            </td>
            <td className="w-28 py-2.5 text-right align-top font-semibold tabular-nums text-stone-900">
              {formatVnd(part.value)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-stone-600">{label}</dt>
      <dd className="font-semibold tabular-nums text-stone-900">{value}</dd>
    </div>
  );
}
