import { num, type TrustStats } from './types';

import { formatPercent } from '@/lib/fresh-feed';

// Phân bố cấp huy hiệu. Cấp đầu ("Người mới về phố") thường chiếm gần hết → tách thành 1 dòng tóm tắt; thanh của các cấp
// cao hơn so với nhau (cấp đông nhất trong nhóm này = thanh đầy) để còn nhìn ra chênh lệch.
export function BadgeLevels({ levels }: { levels: TrustStats['levels'] }) {
  const total = levels.reduce((sum, level) => sum + level.users, 0);
  const [first, ...rest] = levels;
  if (!first || total === 0) return <p className="text-sm text-stone-600">Chưa có dữ liệu.</p>;
  const raised = rest.reduce((sum, level) => sum + level.users, 0);
  const max = Math.max(1, ...rest.map((level) => level.users));
  const share = (users: number) => formatPercent((users / total) * 100);
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <Summary
          label={first.label}
          value={num(first.users)}
          note={`${share(first.users)} người dùng`}
        />
        <Summary
          label="Đã lên cấp"
          value={num(raised)}
          note={`${share(raised)} người dùng`}
          accent
        />
      </div>
      <ul className="flex flex-col gap-2.5">
        {rest.map((level) => (
          <li
            key={level.level}
            className="grid grid-cols-[minmax(0,11rem)_1fr_3.5rem] items-center gap-3 text-sm"
          >
            <span className="truncate text-stone-800" title={level.label}>
              {level.label}
            </span>
            <span className="h-2 overflow-hidden rounded-full bg-stone-100">
              <span
                className="bg-primary block h-full rounded-full"
                style={{ width: `${level.users ? Math.max(4, (level.users / max) * 100) : 0}%` }}
              />
            </span>
            <span className="text-right font-semibold tabular-nums text-stone-900">
              {num(level.users)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Summary(props: { label: string; value: string; note: string; accent?: boolean }) {
  return (
    <div
      className={
        props.accent
          ? 'bg-primary-soft-100 rounded-lg px-3.5 py-3'
          : 'rounded-lg bg-stone-50 px-3.5 py-3'
      }
    >
      <p className="truncate text-xs text-stone-600">{props.label}</p>
      <p className="mt-0.5 text-xl font-semibold tabular-nums text-stone-900">{props.value}</p>
      <p className="text-xs text-stone-600">{props.note}</p>
    </div>
  );
}
