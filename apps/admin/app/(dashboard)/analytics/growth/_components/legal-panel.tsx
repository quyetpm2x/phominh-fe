'use client';

import { cn } from '@pho-minh/ui';

import { ReportPanel } from '../../_components/report-panel';

import { ScopeTag } from './chapter';

import { BlockBody } from '@/app/(dashboard)/analytics/product/_components/block-body';
import { useGrowthBlock, type LegalData } from '@/hooks/useGrowthHealth';
import { periodTitle } from '@/lib/growth-health-format';

const num = (value: number) => value.toLocaleString('vi-VN');

const STATUS = {
  ok: {
    icon: '✓',
    label: 'Dưới ngưỡng — chỉ cần Giấy chứng nhận thông báo',
    tone: 'bg-emerald-50 text-emerald-800',
  },
  near: {
    icon: '!',
    label: 'Sắp chạm ngưỡng (≥ 80%) — nên chuẩn bị hồ sơ giấy phép',
    tone: 'bg-amber-50 text-amber-800',
  },
  over: {
    icon: '✕',
    label: 'Đã vượt ngưỡng — bắt buộc Giấy phép MXH đầy đủ',
    tone: 'bg-red-50 text-red-800',
  },
} as const;

// Ngưỡng NĐ 147/2024 (tài liệu business mục 6): vượt 1 trong 2 → phải có Giấy phép MXH đầy đủ, dù chưa thu phí.
export function LegalPanel() {
  const state = useGrowthBlock<LegalData>('legal');
  return (
    <ReportPanel
      flush
      title="Ngưỡng giấy phép mạng xã hội (NĐ 147/2024)"
      aside={<ScopeTag>Toàn hệ thống · 30 ngày</ScopeTag>}
      description="30 ngày gần nhất, toàn hệ thống, kể cả cộng tác viên. Người dùng thường xuyên tạm tính = người có mở app; lượt truy cập = lượt mở app (chưa gồm lượt vào web)."
    >
      <BlockBody state={state}>{(data) => <LegalBody data={data} />}</BlockBody>
    </ReportPanel>
  );
}

function LegalBody({ data }: { data: LegalData }) {
  const status = STATUS[data.status];
  return (
    <div className="flex flex-col gap-4 px-5 pb-5">
      <p
        className={cn(
          'inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold',
          status.tone,
        )}
      >
        <span aria-hidden="true">{status.icon}</span>
        {status.label}
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <Meter
          label="Người dùng thường xuyên / tháng"
          value={data.window.users}
          limit={data.thresholds.users}
        />
        <Meter
          label="Lượt truy cập / tháng"
          value={data.window.visits}
          limit={data.thresholds.visits}
        />
      </div>
      <table className="w-full text-left text-xs tabular-nums">
        <caption className="sr-only">Theo tháng lịch</caption>
        <thead className="text-stone-600">
          <tr className="border-b border-stone-200">
            <th className="py-1.5 font-medium">Tháng</th>
            <th className="py-1.5 text-right font-medium">Người có mở app</th>
            <th className="py-1.5 text-right font-medium">Lượt mở app</th>
          </tr>
        </thead>
        <tbody>
          {[...data.months].reverse().map((m) => (
            <tr key={m.key} className="border-b border-stone-100 last:border-0">
              <td className="py-1.5 text-stone-800">{periodTitle(m.key, 'month')}</td>
              <td className="py-1.5 text-right text-stone-900">{num(m.users)}</td>
              <td className="py-1.5 text-right text-stone-900">{num(m.visits)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Thanh tiến độ tới ngưỡng, vạch mốc 80%. */
function Meter({ label, value, limit }: { label: string; value: number; limit: number }) {
  const ratio = value / limit;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs font-semibold text-stone-700">{label}</span>
        <span className="text-xs text-stone-600">{Math.round(ratio * 100)}% ngưỡng</span>
      </div>
      <div className="mt-1 text-xl font-semibold tabular-nums text-stone-900">
        {num(value)} <span className="text-sm font-normal text-stone-500">/ {num(limit)}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={value}
        className="relative mt-2 h-2 rounded-full bg-stone-100"
      >
        <div
          className={cn(
            'h-full rounded-full',
            ratio >= 1 ? 'bg-red-600' : ratio >= 0.8 ? 'bg-amber-500' : 'bg-[#881144]',
          )}
          style={{ width: `${Math.min(100, ratio * 100)}%` }}
        />
        <span
          aria-hidden="true"
          className="absolute -top-1 bottom-[-4px] left-[80%] w-px bg-stone-400"
        />
      </div>
    </div>
  );
}

/** Băng cảnh báo đầu trang khi đã sắp chạm / vượt ngưỡng (≥ 80%) — dưới ngưỡng thì không hiện gì. */
export function LegalAlert() {
  const { data } = useGrowthBlock<LegalData>('legal');
  if (!data || data.status === 'ok') return null;
  const status = STATUS[data.status];
  return (
    <a
      href="#tuan-thu"
      role="alert"
      className={cn(
        'flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold',
        status.tone,
      )}
    >
      <span aria-hidden="true">{status.icon}</span>
      NĐ 147: {status.label}
      <span className="ml-auto text-xs font-normal underline">Xem chi tiết</span>
    </a>
  );
}
