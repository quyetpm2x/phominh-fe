'use client';

import { cn } from '@pho-minh/ui';

import { isCurrentPeriod, periodLabel, shiftPeriod } from '@/lib/collaborator-kpi';
import { todayValue, type RangeMode } from '@/lib/vn-date-range';

const MODES: { mode: RangeMode; label: string }[] = [
  { mode: 'day', label: 'Ngày' },
  { mode: 'month', label: 'Tháng' },
];

const STEP =
  'flex size-9 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:text-stone-300 disabled:hover:bg-transparent';

// Chọn kỳ xem KPI: Ngày / Tháng + lùi / tiến từng kỳ (không tiến quá kỳ hiện tại theo giờ VN). Không dùng ô lịch gốc
// của trình duyệt vì nó hiện tên tháng tiếng Anh ("November 2026").
export function PeriodPicker({
  mode,
  value,
  onChange,
}: {
  mode: RangeMode;
  value: string;
  onChange: (mode: RangeMode, value: string) => void;
}) {
  const current = isCurrentPeriod(mode, value);
  const unit = mode === 'day' ? 'ngày' : 'tháng';
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ModeToggle mode={mode} onChange={(next) => onChange(next, todayValue(next))} />
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          aria-label={`${unit} trước`}
          onClick={() => onChange(mode, shiftPeriod(mode, value, -1))}
          className={STEP}
        >
          <Chevron direction="left" />
        </button>
        <span
          aria-live="polite"
          className="min-w-[9.5rem] text-center text-sm font-semibold tabular-nums text-stone-900"
        >
          {periodLabel(mode, value)}
        </span>
        <button
          type="button"
          aria-label={`${unit} sau`}
          disabled={current}
          onClick={() => onChange(mode, shiftPeriod(mode, value, 1))}
          className={STEP}
        >
          <Chevron direction="right" />
        </button>
      </div>
      {!current ? (
        <button
          type="button"
          onClick={() => onChange(mode, todayValue(mode))}
          className="text-primary text-sm font-semibold hover:underline"
        >
          {mode === 'day' ? 'Hôm nay' : 'Tháng này'}
        </button>
      ) : null}
    </div>
  );
}

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={direction === 'left' ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ModeToggle({ mode, onChange }: { mode: RangeMode; onChange: (mode: RangeMode) => void }) {
  return (
    <div
      role="group"
      aria-label="Xem KPI theo"
      className="flex rounded-lg border border-stone-200 bg-stone-50 p-0.5"
    >
      {MODES.map((option) => (
        <button
          key={option.mode}
          type="button"
          aria-pressed={mode === option.mode}
          onClick={() => onChange(option.mode)}
          className={cn(
            'rounded-md px-3 py-1.5 text-sm font-medium',
            mode === option.mode
              ? 'bg-white text-stone-900 shadow-[0_1px_2px_rgba(36,5,15,0.1)]'
              : 'text-stone-600 hover:text-stone-900',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
