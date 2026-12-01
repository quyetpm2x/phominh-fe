'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { ReportPanel } from '../../_components/report-panel';

import { ScopeTag } from './chapter';

import { BlockBody } from '@/app/(dashboard)/analytics/product/_components/block-body';
import { ColumnChart } from '@/components/charts/column-chart';
import { Headline } from '@/components/user-activity/trends/headline';
import { useGrowthBlock, type EngagementData } from '@/hooks/useGrowthHealth';
import { percent, shareAtLeast } from '@/lib/growth-health-format';

const num = (value: number) => value.toLocaleString('vi-VN');

const WINDOWS = [
  { days: 7, key: 'days7', heavy: 4, label: '7 ngày' },
  { days: 30, key: 'days30', heavy: 15, label: '30 ngày' },
] as const;

// Mức độ dùng app: trong 7 / 30 ngày gần nhất, bao nhiêu người mở app đúng 1, 2, … ngày. Lệch hẳn về bên trái = phần
// lớn chỉ ghé qua; có "đuôi" bên phải = có nhóm dùng gần như hằng ngày (dấu hiệu thói quen).
export function EngagementPanel({ filter }: { filter: Record<string, string> }) {
  const params = filter.areaId ? { areaId: filter.areaId } : undefined;
  const state = useGrowthBlock<EngagementData>('engagement', params);
  const [index, setIndex] = React.useState(0);
  const win = WINDOWS[index]!;
  const histogram = state.data?.[win.key] ?? [];
  const total = histogram.reduce((sum, n) => sum + n, 0);
  return (
    <ReportPanel
      flush
      title="Mức độ dùng app"
      description={`Số người theo số ngày có mở app trong ${win.label} gần nhất (tính cả hôm nay). Không theo tuần / tháng ở trên.`}
      aside={
        <div className="flex flex-wrap items-center justify-end gap-3">
          <ScopeTag>Không theo tuần / tháng</ScopeTag>
          <WindowSwitch index={index} onChange={setIndex} />
          <Headline
            loading={state.loading}
            value={percent(shareAtLeast(histogram, win.heavy))}
            caption={`dùng từ ${win.heavy}/${win.days} ngày trở lên`}
          />
        </div>
      }
    >
      <BlockBody state={state} rows={5}>
        {() => (
          <div className="px-5 pb-5">
            <ColumnChart
              label={`Số người theo số ngày mở app trong ${win.label}`}
              data={histogram.map((users, i) => ({
                key: i + 1,
                tick: win.days === 7 || i === 0 || (i + 1) % 5 === 0 ? String(i + 1) : '',
                value: users,
                title: `Mở app ${i + 1}/${win.days} ngày`,
                lines: [
                  `${num(users)} người`,
                  `${percent(total ? users / total : null)} người hoạt động`,
                ],
              }))}
            />
            <p className="mt-2 text-center text-xs text-stone-600">Số ngày có mở app</p>
          </div>
        )}
      </BlockBody>
    </ReportPanel>
  );
}

function WindowSwitch({ index, onChange }: { index: number; onChange: (index: number) => void }) {
  return (
    <div
      role="group"
      aria-label="Cửa sổ"
      className="flex gap-0.5 rounded-lg border border-stone-200 bg-stone-50 p-0.5"
    >
      {WINDOWS.map((w, i) => (
        <button
          key={w.key}
          type="button"
          aria-pressed={i === index}
          onClick={() => onChange(i)}
          className={cn(
            'rounded-md px-2.5 py-1 text-xs',
            i === index
              ? 'bg-white font-semibold text-stone-900 shadow-sm'
              : 'text-stone-600 hover:text-stone-900',
          )}
        >
          {w.label}
        </button>
      ))}
    </div>
  );
}
