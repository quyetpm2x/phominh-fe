import { cn } from '@pho-minh/ui';
import type * as React from 'react';

export type HealthTone = 'ok' | 'warn' | 'bad' | 'neutral';

const TONE_DOT: Record<HealthTone, string> = {
  ok: 'bg-admin-green',
  warn: 'bg-admin-amber',
  bad: 'bg-admin-red',
  neutral: 'bg-stone-300',
};

export interface HealthRow {
  label: string;
  value: string;
  hint?: string;
  tone?: HealthTone;
}

// Thẻ chỉ số dạng danh sách nhãn — giá trị (giá trị căn phải, số đơn cách): nhiều thẻ đặt cạnh nhau cao bằng nhau, mắt
// quét dọc 1 cột số. Chấm màu cho chỉ số có ngưỡng tốt / xấu, chú thích nhỏ ngay dưới nhãn.
export function HealthCard(props: {
  title: string;
  note?: string;
  rows: readonly HealthRow[];
  children?: React.ReactNode;
}) {
  return (
    <section className="flex flex-col rounded-xl border border-stone-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-stone-900">{props.title}</h3>
      {props.note ? <p className="mt-0.5 text-xs text-stone-600">{props.note}</p> : null}
      <dl className="mt-2 divide-y divide-stone-100">
        {props.rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3 py-2">
            <dt className="min-w-0 text-sm text-stone-700">
              <span className="flex items-center gap-1.5">
                {row.tone ? (
                  <span
                    aria-hidden="true"
                    className={cn('size-2 flex-none rounded-full', TONE_DOT[row.tone])}
                  />
                ) : null}
                {row.label}
              </span>
              {row.hint ? <span className="block text-xs text-stone-600">{row.hint}</span> : null}
            </dt>
            <dd className="shrink-0 text-base font-semibold tabular-nums text-stone-900">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      {props.children}
    </section>
  );
}
