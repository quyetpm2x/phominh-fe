import { cn } from '@pho-minh/ui';

import type { FreshFeedRate } from './types';

import {
  formatPercent,
  FRESH_FEED_TARGET,
  freshFeedStatus,
  LOW_SAMPLE_SESSIONS,
  percentDelta,
} from '@/lib/fresh-feed';

const fmt = (n: number) => n.toLocaleString('vi-VN');

// Cột tóm tắt bên trái biểu đồ: con số chính, đạt / chưa đạt mục tiêu (biểu tượng + chữ, không chỉ màu), so với kỳ
// trước, số lượt mở app làm mẫu và cảnh báo khi mẫu còn ít.
export function FreshFeedSummary({ data }: { data: FreshFeedRate }) {
  const delta = percentDelta(data.percentage, data.previous?.percentage ?? null);
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-stone-700">Lượt mở app thấy bài mới</h2>
      <div className="text-6xl font-semibold leading-none tracking-tight text-stone-900">
        {formatPercent(data.percentage)}
      </div>
      <FreshFeedStatusPill percent={data.percentage} />
      <dl className="space-y-1.5 text-sm">
        <div>
          <dt className="sr-only">Số lượt</dt>
          <dd className="tabular-nums text-stone-700">
            <span className="font-semibold text-stone-900">{fmt(data.sessionsWithNewPost)}</span> /{' '}
            {fmt(data.totalSessions)} lượt mở app trong {data.days} ngày gần nhất
          </dd>
        </div>
        <div>
          <dt className="sr-only">So với kỳ trước</dt>
          <dd className="text-stone-700">
            {delta && data.previous ? (
              <>
                <DeltaText delta={delta} /> so với {data.days} ngày trước đó (
                {formatPercent(data.previous.percentage)})
              </>
            ) : (
              <span className="text-stone-600">Chưa có số kỳ trước để so sánh</span>
            )}
          </dd>
        </div>
      </dl>
      {data.totalSessions > 0 && data.totalSessions < LOW_SAMPLE_SESSIONS ? (
        <p className="border-admin-amber-soft-border bg-admin-amber-soft text-admin-amber-text rounded-lg border px-3 py-2 text-xs">
          Mới có {fmt(data.totalSessions)} lượt mở app — tỉ lệ còn dao động mạnh, đọc như xu hướng
          sơ bộ.
        </p>
      ) : null}
    </div>
  );
}

/** Đạt / dưới mục tiêu — biểu tượng + chữ, không chỉ màu (dùng cả ở thẻ G1 trên Dashboard). */
export function FreshFeedStatusPill({ percent }: { percent: number | null }) {
  const status = freshFeedStatus(percent);
  if (status === 'none') {
    return <span className="text-sm text-stone-600">Chưa có lượt mở app trong kỳ này</span>;
  }
  const met = status === 'met';
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        met ? 'bg-admin-green-soft text-admin-green' : 'bg-admin-amber-soft text-admin-amber-text',
      )}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {met ? (
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path d="M12 7v6m0 4h.01" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        )}
      </svg>
      {met ? 'Đạt' : 'Dưới'} mục tiêu {FRESH_FEED_TARGET}%
    </span>
  );
}

function DeltaText({ delta }: { delta: NonNullable<ReturnType<typeof percentDelta>> }) {
  const arrow = delta.direction === 'up' ? '↑' : delta.direction === 'down' ? '↓' : '';
  return (
    <span
      className={cn(
        'font-semibold tabular-nums',
        delta.direction === 'up' && 'text-admin-green',
        delta.direction === 'down' && 'text-admin-red-text',
        delta.direction === 'flat' && 'text-stone-900',
      )}
    >
      {arrow ? <span aria-hidden="true">{arrow} </span> : null}
      {delta.text}
    </span>
  );
}
