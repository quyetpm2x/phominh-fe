import { HealthCard, type HealthRow } from './health-card';

import type { ApiRoute, AppHealth } from '@/hooks/useAppHealth';
import {
  deliveryTone,
  formatRate,
  gpsTone,
  latencyTone,
  serverErrorTone,
} from '@/lib/app-health-format';

const num = (value: number) => value.toLocaleString('vi-VN');
const ms = (value: number | null) => (value === null ? '—' : `${num(value)} ms`);

// Ghi nhận mới của A2: thông báo đẩy đã gửi / được bấm, tốc độ + lỗi API phía server, sai số GPS lúc đăng bài. Số chỉ
// có từ lúc bản backend / app mới bắt đầu ghi.
export function TelemetrySection({
  telemetry,
  period,
}: {
  telemetry: AppHealth['telemetry'];
  period: string;
}) {
  const { api } = telemetry;
  return (
    <>
      <TelemetryCards telemetry={telemetry} period={period} />
      {api.slowest.length || api.failing.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <RouteTable title="API chậm nhất (≥ 20 lượt)" routes={api.slowest} />
          <RouteTable title="API lỗi server nhiều nhất" routes={api.failing} />
        </div>
      ) : null}
    </>
  );
}

type Telemetry = AppHealth['telemetry'];

const pushRows = (push: Telemetry['push']): HealthRow[] => [
  {
    label: 'Gửi thành công',
    value: formatRate(push.deliveryRate),
    tone: deliveryTone(push.deliveryRate),
    hint: `${num(push.failed)} lượt lỗi`,
  },
  {
    label: 'Được bấm mở',
    value: formatRate(push.openRate),
    hint: `${num(push.opened)} lượt bấm (app bản mới báo)`,
  },
];

const apiRows = (api: Telemetry['api']): HealthRow[] => [
  {
    label: 'Lỗi server (5xx)',
    value: formatRate(api.errorRate, 2),
    tone: serverErrorTone(api.errorRate),
  },
  { label: 'Trung bình', value: ms(api.avgMs) },
  {
    label: '95% request xong',
    value: api.p95 ?? '—',
    tone: latencyTone(api.p95),
    hint: `một nửa xong ${api.p50 ?? '—'}`,
  },
];

const gpsRows = (gps: Telemetry['gps']): HealthRow[] => [
  {
    label: 'Sai số > 100 m',
    value: formatRate(gps.poorRate),
    tone: gpsTone(gps.poorRate),
    hint: 'Dễ lệch khu ở nơi nhà cao tầng',
  },
  { label: 'Sai số trung vị', value: gps.medianM === null ? '—' : `${num(gps.medianM)} m` },
];

function TelemetryCards({ telemetry, period }: { telemetry: Telemetry; period: string }) {
  const { push, api, gps } = telemetry;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <HealthCard
        title="Thông báo đã gửi"
        note={`${num(push.sent + push.failed)} lượt gửi trong ${period}`}
        rows={pushRows(push)}
      />
      <HealthCard
        title="Tốc độ API (server)"
        note={`${num(api.requests)} request trong ${period}`}
        rows={apiRows(api)}
      />
      <HealthCard
        title="Định vị lúc đăng bài"
        note={`${num(gps.reported)} bài đăng từ vị trí hiện tại có báo sai số`}
        rows={gpsRows(gps)}
      />
    </div>
  );
}

function RouteTable({ title, routes }: { title: string; routes: ApiRoute[] }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-stone-900">{title}</h3>
      {routes.length === 0 ? (
        <p className="mt-2 text-sm text-stone-600">Không có.</p>
      ) : (
        <table className="mt-2 w-full text-left text-xs tabular-nums">
          <thead className="text-stone-600">
            <tr className="border-b border-stone-200">
              <th className="py-1.5 font-medium">Route</th>
              <th className="py-1.5 text-right font-medium">Lượt</th>
              <th className="py-1.5 text-right font-medium">TB</th>
              <th className="py-1.5 text-right font-medium">95%</th>
              <th className="py-1.5 text-right font-medium">Lỗi</th>
            </tr>
          </thead>
          <tbody>
            {routes.map((r) => (
              <tr key={r.route} className="border-b border-stone-100 text-stone-900 last:border-0">
                <td className="max-w-[16rem] truncate py-1.5 font-mono text-[11px]" title={r.route}>
                  {r.route}
                </td>
                <td className="py-1.5 text-right">{num(r.requests)}</td>
                <td className="py-1.5 text-right">{ms(r.avgMs)}</td>
                <td className="py-1.5 text-right">{r.p95 ?? '—'}</td>
                <td className="py-1.5 text-right">{formatRate(r.errorRate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
