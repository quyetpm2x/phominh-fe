'use client';

import { HealthCard } from './health-card';
import { StabilityCard, StabilityDetails } from './stability-section';
import { TelemetrySection } from './telemetry-section';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { AdminSelect } from '@/components/admin-select';
import type { AppHealth, HealthDays, useAppHealth } from '@/hooks/useAppHealth';
import { abnormalTone, formatNumber, formatRate } from '@/lib/app-health-format';

const DAYS: { value: string; label: string }[] = [
  { value: '7', label: '7 ngày qua' },
  { value: '30', label: '30 ngày qua' },
  { value: '90', label: '90 ngày qua' },
];

const minutes = (value: number | null) => (value === null ? '—' : `${formatNumber(value)} phút`);

/** Chọn khoảng ngày cho khối Sức khoẻ app + biểu đồ hoạt động. */
export function HealthDaysSelect({
  days,
  onChange,
}: {
  days: HealthDays;
  onChange: (days: HealthDays) => void;
}) {
  return (
    <AdminSelect
      ariaLabel="Khoảng thời gian"
      size="sm"
      className="w-36"
      value={String(days)}
      onChange={(value) => onChange(Number(value) as HealthDays)}
      options={DAYS}
    />
  );
}

// "Sức khoẻ app" ở A2 — hoạt động / mức dùng / thông báo không tính cộng tác viên (cùng định nghĩa DAU với G9, G10),
// ổn định + phiên bản tính mọi thiết bị: 4 thẻ cùng chiều cao (người dùng, mức dùng, thông báo, ổn định), bên
// dưới là phiên bản + lỗi hàng đầu khi bản app mới đã gửi telemetry.
export function AppHealthPanel({ state }: { state: ReturnType<typeof useAppHealth> }) {
  const { health, error, loading, days, setDays } = state;
  return (
    <section aria-labelledby="app-health-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="app-health-title" className="text-base font-semibold text-stone-900">
            Sức khoẻ app
          </h2>
          <p className="text-sm text-stone-600">
            Hoạt động không tính cộng tác viên · ổn định tính mọi thiết bị · ngày theo giờ Việt Nam
          </p>
        </div>
        <HealthDaysSelect days={days} onChange={setDays} />
      </div>
      <AdminError message={error} />
      {health ? (
        <HealthCards health={health} />
      ) : loading || !error ? (
        <AdminSkeleton rows={3} />
      ) : null}
    </section>
  );
}

function HealthCards({ health }: { health: AppHealth }) {
  const { users, usage, push } = health;
  const period = `${health.days} ngày`;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <HealthCard
          title="Người dùng"
          note={`${users.total.toLocaleString('vi-VN')} tài khoản`}
          rows={[
            { label: 'Hoạt động 7 ngày (WAU)', value: users.wau.toLocaleString('vi-VN') },
            { label: 'Hoạt động 30 ngày (MAU)', value: users.mau.toLocaleString('vi-VN') },
            {
              label: 'Gắn bó DAU / MAU',
              value: formatRate(users.stickiness),
              hint: 'App cộng đồng tốt: ≥ 20%',
            },
            { label: `Người mới (${period})`, value: users.newInWindow.toLocaleString('vi-VN') },
          ]}
        />
        <HealthCard
          title="Mức dùng"
          note={`${usage.sessions.toLocaleString('vi-VN')} phiên trong ${period} · thời lượng: ${usage.sampleDays} ngày gần nhất`}
          rows={[
            { label: 'Phiên / người / ngày', value: formatNumber(usage.sessionsPerActiveDay) },
            { label: 'Thời lượng trung bình', value: minutes(usage.avgMinutes) },
            { label: 'Thời lượng trung vị', value: minutes(usage.medianMinutes) },
            {
              label: 'Phiên đóng bất thường',
              value: formatRate(usage.abnormalCloseRate),
              tone: abnormalTone(usage.abnormalCloseRate),
              hint: 'Mở > 6 giờ chưa đóng: crash / bị tắt ngang',
            },
          ]}
        />
        <HealthCard
          title="Thông báo đẩy"
          note={`${push.activeUsers} người hoạt động trong ${period}`}
          rows={[
            {
              label: 'Nhận được thông báo',
              value: formatRate(push.reachRate),
              tone: push.activeUsers
                ? push.reachRate !== null && push.reachRate >= 0.5
                  ? 'ok'
                  : 'bad'
                : 'neutral',
              hint: `${push.reachable} người có token push`,
            },
            { label: 'iOS', value: push.ios.toLocaleString('vi-VN') },
            { label: 'Android', value: push.android.toLocaleString('vi-VN') },
          ]}
        />
        <StabilityCard health={health} />
      </div>
      <StabilityDetails health={health} />
      {health.telemetry ? <TelemetrySection telemetry={health.telemetry} period={period} /> : null}
    </>
  );
}
