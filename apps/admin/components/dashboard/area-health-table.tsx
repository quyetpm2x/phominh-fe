'use client';

import Link from 'next/link';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { Pill } from '@/components/pill';
import { useAdminResource } from '@/hooks/useAdminResource';
import { screenHref } from '@/lib/nav';
import type { Tone } from '@/lib/types';

type AreaStatus = 'healthy' | 'watch' | 'needs_seed' | 'no_data';

interface AreaHealth {
  areaId: string;
  name: string;
  snapshotDate: string | null;
  newPosts: number | null;
  emptyFeedPercent: number | null;
  avgPostAgeHours: number | null;
  status: AreaStatus;
}

const AREA_STATUS: Record<AreaStatus, { label: string; tone: Tone }> = {
  healthy: { label: 'Khoẻ', tone: 'ok' },
  watch: { label: 'Cần theo dõi', tone: 'warn' },
  needs_seed: { label: 'Cần bài khởi động', tone: 'bad' },
  no_data: { label: 'Chưa đủ dữ liệu', tone: 'neutral' },
};

const CELL = 'px-3 py-3 first:pl-5 last:pr-5';

function AreaHealthRow({ area }: { area: AreaHealth }) {
  const status = AREA_STATUS[area.status];
  return (
    <tr className="border-stone-75 border-b last:border-0">
      <th scope="row" className={`${CELL} min-w-[6.5rem] font-medium`}>
        {area.name}
      </th>
      <td className={CELL}>{area.newPosts ?? '—'}</td>
      <td className={CELL}>{area.emptyFeedPercent === null ? '—' : `${area.emptyFeedPercent}%`}</td>
      <td className={CELL}>
        {area.avgPostAgeHours === null ? '—' : `${area.avgPostAgeHours} giờ`}
      </td>
      <td className={CELL}>
        <span className="whitespace-nowrap">
          <Pill tone={status.tone}>{status.label}</Pill>
        </span>
      </td>
    </tr>
  );
}

const HEADERS = ['Khu vực', 'Bài mới/ngày', 'Dòng tin trống', 'Tuổi TB khi xem', 'Trạng thái'];

// G2 — sức khoẻ nội dung từng khu vực (bản tổng hợp ngày gần nhất).
export function AreaHealthTable() {
  const { data, error } = useAdminResource<AreaHealth[]>('/api/admin/analytics/area-health');

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold">Sức khoẻ nội dung theo khu vực — G2</h2>
          <p className="mt-0.5 text-xs text-stone-600">Theo bản tổng hợp ngày gần nhất</p>
        </div>
        <Link href={screenHref('G2')} className="text-primary text-xs font-medium hover:underline">
          Xem đầy đủ phân tích G2 →
        </Link>
      </div>
      <AdminError message={error} className="m-5 rounded-lg px-4 py-3 text-sm" />
      {!data && !error ? <AdminSkeleton rows={3} compact /> : null}
      {data?.length === 0 ? (
        <p className="px-5 py-4 text-sm text-stone-600">Chưa có khu vực nào đang mở.</p>
      ) : null}
      {data?.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="border-b border-stone-100 text-xs font-semibold uppercase tracking-wide text-stone-600">
              <tr>
                {HEADERS.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="whitespace-nowrap px-3 py-2 font-semibold first:pl-5 last:pr-5"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((area) => (
                <AreaHealthRow key={area.areaId} area={area} />
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <p className="mt-auto border-t border-stone-100 bg-stone-50 px-5 py-3 text-xs leading-relaxed text-stone-600">
        <b className="font-semibold text-stone-700">Dòng tin trống</b>: % lượt mở app mà quanh Nhà
        không còn bài nào — từ 10% là cần theo dõi, từ 30% là cần bài khởi động.{' '}
        <b className="font-semibold text-stone-700">Tuổi TB khi xem</b>: bài được xem đã đăng bao
        lâu.
      </p>
    </section>
  );
}
