import { cn } from '@pho-minh/ui';

export interface Metric {
  label: string;
  value: string;
  hint?: string;
}

// Lưới chỉ số trong 1 khung, ngăn bằng vạch mảnh (không phải mỗi số 1 thẻ rời). Số dùng chữ thường của giao diện,
// số tỉ lệ (không tabular) vì đứng riêng lẻ.
export function MetricGrid({ metrics, columns = 3 }: { metrics: Metric[]; columns?: 2 | 3 | 4 }) {
  return (
    <dl
      className={cn(
        'grid grid-cols-1 border-t border-stone-200 sm:grid-cols-2',
        columns === 3 && 'lg:grid-cols-3',
        columns === 4 && 'lg:grid-cols-4',
      )}
    >
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="-ml-px -mt-px border-l border-t border-stone-200 px-5 py-4"
        >
          <dt className="text-sm text-stone-600">{metric.label}</dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">
            {metric.value}
          </dd>
          {metric.hint ? (
            <dd className="mt-1 text-xs leading-relaxed text-stone-600">{metric.hint}</dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
