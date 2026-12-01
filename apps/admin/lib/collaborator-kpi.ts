import { formatCount } from './number-format.ts';
import { todayValue, type RangeMode } from './vn-date-range.ts';

export interface KpiProgress {
  text: string;
  /** Tỉ lệ 0–1 cho thanh tiến độ, vượt mục tiêu vẫn là 1; chưa đặt mục tiêu thì null. */
  ratio: number | null;
  met: boolean;
}

export function kpiProgress(count: number, target: number): KpiProgress {
  if (target <= 0) return { text: formatCount(count), ratio: null, met: false };
  return {
    text: `${formatCount(count)} / ${formatCount(target)}`,
    ratio: Math.min(1, count / target),
    met: count >= target,
  };
}

/** Không dùng ô lịch gốc vì trình duyệt hiện tên tháng tiếng Anh. */
export function periodLabel(mode: RangeMode, value: string): string {
  const [year, month, day] = value.split('-');
  return mode === 'month'
    ? `Tháng ${Number(month)}/${year}`
    : `Ngày ${Number(day)}/${Number(month)}/${year}`;
}

export function shiftPeriod(mode: RangeMode, value: string, delta: number): string {
  const [year = 1970, month = 1, day = 1] = value.split('-').map(Number);
  const pad = (n: number) => String(n).padStart(2, '0');
  if (mode === 'month') {
    const index = year * 12 + (month - 1) + delta;
    return `${Math.floor(index / 12)}-${pad((index % 12) + 1)}`;
  }
  const date = new Date(Date.UTC(year, month - 1, day + delta));
  return date.toISOString().slice(0, 10);
}

/** Nút "tiến" tắt khi đang ở kỳ hiện tại, không xem được tương lai. */
export function isCurrentPeriod(mode: RangeMode, value: string, now: Date = new Date()): boolean {
  return value >= todayValue(mode, now);
}

export function teamTotals(
  items: readonly { postsCount: number; votesCount: number; commentsCount: number }[],
) {
  return items.reduce(
    (sum, item) => ({
      posts: sum.posts + item.postsCount,
      votes: sum.votes + item.votesCount,
      comments: sum.comments + item.commentsCount,
    }),
    { posts: 0, votes: 0, comments: 0 },
  );
}

export function peakHourText(hour: number | null): string {
  return hour === null ? '—' : `${hour}h–${hour + 1}h`;
}
