// Logic thuần của màn Cộng tác viên (E4): tiến độ KPI, nhãn và điều hướng kỳ xem. Test: collaborator-kpi.test.mjs.
import { todayValue, type RangeMode } from './vn-date-range.ts';

export interface KpiProgress {
  /** "12" khi chưa đặt mục tiêu, "12 / 30" khi có. */
  text: string;
  /** Tỉ lệ 0–1 để vẽ thanh tiến độ (vượt mục tiêu vẫn là 1); chưa đặt mục tiêu → null. */
  ratio: number | null;
  met: boolean;
}

export function kpiProgress(count: number, target: number): KpiProgress {
  const fmt = (n: number) => n.toLocaleString('vi-VN');
  if (target <= 0) return { text: fmt(count), ratio: null, met: false };
  return {
    text: `${fmt(count)} / ${fmt(target)}`,
    ratio: Math.min(1, count / target),
    met: count >= target,
  };
}

/** "Tháng 11/2026" / "Ngày 29/11/2026" — không dùng ô lịch gốc vì trình duyệt hiện tên tháng tiếng Anh. */
export function periodLabel(mode: RangeMode, value: string): string {
  const [year, month, day] = value.split('-');
  return mode === 'month'
    ? `Tháng ${Number(month)}/${year}`
    : `Ngày ${Number(day)}/${Number(month)}/${year}`;
}

/** Lùi / tiến `delta` ngày hoặc tháng, trả lại đúng định dạng ô (YYYY-MM-DD / YYYY-MM). */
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

/** Đang xem kỳ hiện tại (hoặc sau đó) theo giờ VN — nút "tiến" bị tắt, không xem được tương lai. */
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

/** Giờ mở app nhiều nhất: "20h–21h"; chưa mở lần nào trong kỳ → "—". */
export function peakHourText(hour: number | null): string {
  return hour === null ? '—' : `${hour}h–${hour + 1}h`;
}
