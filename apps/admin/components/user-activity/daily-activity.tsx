import { cn } from '@pho-minh/ui';

import type { UserActivityOverview } from '@/hooks/useUserActivityOverview';
import { longDay, shortDay, tickIndexes } from '@/lib/fresh-feed';

const num = (value: number) => value.toLocaleString('vi-VN');

type Day = UserActivityOverview['daily'][number];

// Người hoạt động theo từng ngày (cột), số lượt mở app trong bong bóng rê chuột + bản đọc màn hình. Thuần CSS: cột cao
// full khung rồi đẩy thanh xuống đáy — % chiều cao chỉ tính được khi cha có chiều cao xác định.
export function DailyActivity({ days }: { days: UserActivityOverview['daily'] }) {
  const max = Math.max(1, ...days.map((d) => d.activeUsers));
  // Ít ngày (≤ 14): ghi số trên đầu từng cột, mọi ngày đều có nhãn.
  const few = days.length <= 14;
  const ticks = new Set(tickIndexes(days.length, 8));
  return (
    <div>
      <Summary days={days} />
      <ul
        aria-label="Người hoạt động theo ngày"
        className={cn('flex h-48 items-stretch', few ? 'gap-2' : 'gap-[3px]')}
      >
        {days.map((d) => {
          const text = `${longDay(d.day)}: ${num(d.activeUsers)} người, ${num(d.sessions)} lượt mở app`;
          return (
            <li key={d.day} title={text} className="group flex h-full flex-1 flex-col justify-end">
              <span className="sr-only">{text}</span>
              {few ? (
                <span
                  aria-hidden="true"
                  className="mb-1 text-center text-xs font-semibold tabular-nums text-stone-900"
                >
                  {num(d.activeUsers)}
                </span>
              ) : null}
              <span
                aria-hidden="true"
                className={
                  d.activeUsers > 0
                    ? 'block w-full rounded-t-sm bg-[#B5305A] group-hover:bg-[#881144]'
                    : 'block h-0.5 w-full bg-stone-200'
                }
                style={d.activeUsers > 0 ? { height: `${(d.activeUsers / max) * 85}%` } : undefined}
              />
            </li>
          );
        })}
      </ul>
      <div
        aria-hidden="true"
        className={cn(
          'mt-1.5 flex border-t border-stone-200 pt-1.5 text-xs text-stone-600',
          few ? 'gap-2' : 'gap-[3px]',
        )}
      >
        {days.map((d, index) => (
          <span
            key={d.day}
            className={cn('flex-1 whitespace-nowrap tabular-nums', few && 'text-center')}
          >
            {ticks.has(index) ? shortDay(d.day) : ''}
          </span>
        ))}
      </div>
    </div>
  );
}

function Summary({ days }: { days: Day[] }) {
  const peak = days.reduce<Day | undefined>(
    (best, d) => (!best || d.activeUsers > best.activeUsers ? d : best),
    undefined,
  );
  const avg = days.length ? days.reduce((sum, d) => sum + d.activeUsers, 0) / days.length : 0;
  return (
    <p className="mb-3 text-xs text-stone-600">
      Trung bình{' '}
      <span className="font-semibold tabular-nums text-stone-900">
        {avg.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}
      </span>{' '}
      người/ngày
      {peak && peak.activeUsers > 0 ? (
        <>
          {' · '}cao nhất{' '}
          <span className="font-semibold tabular-nums text-stone-900">{num(peak.activeUsers)}</span>{' '}
          vào {longDay(peak.day)}
        </>
      ) : null}
    </p>
  );
}
