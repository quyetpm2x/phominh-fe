import { cn } from '@pho-minh/ui';

import { kpiProgress } from '@/lib/collaborator-kpi';

/** 1 ô KPI: số thực / mục tiêu + thanh tiến độ mảnh (xanh khi đạt). Chưa đặt mục tiêu thì chỉ có số. */
export function KpiCell({
  count,
  target,
  label,
}: {
  count: number;
  target: number;
  label: string;
}) {
  const progress = kpiProgress(count, target);
  return (
    <div className="min-w-[6.5rem]">
      <div
        className={cn(
          'text-sm font-semibold tabular-nums',
          progress.met ? 'text-admin-green' : 'text-stone-900',
        )}
      >
        {progress.text}
      </div>
      {progress.ratio === null ? (
        <div className="mt-1 text-xs text-stone-600">Chưa đặt mục tiêu</div>
      ) : (
        <div
          role="progressbar"
          aria-label={`${label}: ${progress.text}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress.ratio * 100)}
          className="mt-1.5 h-1.5 w-full max-w-[7rem] overflow-hidden rounded-full bg-stone-100"
        >
          <div
            className={cn('h-full rounded-full', progress.met ? 'bg-admin-green' : 'bg-admin-wine')}
            style={{ width: `${Math.round(progress.ratio * 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}
