import { HealthCard } from './health-card';

import type { AppHealth } from '@/hooks/useAppHealth';
import {
  coldStartTone,
  crashFreeTone,
  formatMs,
  formatNumber,
  formatRate,
} from '@/lib/app-health-format';

/** Bản app có gửi telemetry chưa — chưa thì thẻ Ổn định nói rõ, không hiện 0 / 100% gây hiểu nhầm là app rất ổn. */
export const hasTelemetry = (health: AppHealth) =>
  health.stability.reportedSessions > 0 || health.versions.users > 0;

// Thẻ Ổn định (cùng hàng với Người dùng / Mức dùng / Thông báo). Số chỉ tính trên bản app có gửi telemetry.
export function StabilityCard({ health }: { health: AppHealth }) {
  const s = health.stability;
  if (!hasTelemetry(health)) {
    return (
      <HealthCard title="Ổn định" rows={[]}>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Chưa có dữ liệu. Số crash, lỗi API, thời gian khởi động và phiên bản sẽ hiện khi người
          dùng cập nhật bản app mới.
        </p>
      </HealthCard>
    );
  }
  return (
    <HealthCard
      title="Ổn định"
      note={`Trên ${s.reportedSessions.toLocaleString('vi-VN')} phiên của bản app mới`}
      rows={[
        {
          label: 'Phiên không crash',
          value: formatRate(s.crashFreeRate, 2),
          tone: crashFreeTone(s.crashFreeRate),
          hint: 'Tốt khi ≥ 99,5%',
        },
        { label: 'Crash / lỗi JS', value: `${s.crashes} / ${s.jsErrors}` },
        { label: 'Lỗi API / 100 phiên', value: formatNumber(s.apiErrorsPer100Sessions) },
        {
          label: 'Khởi động (trung vị)',
          value: formatMs(s.coldStartMs?.p50 ?? null),
          tone: coldStartTone(s.coldStartMs?.p50 ?? null),
          hint: `p90: ${formatMs(s.coldStartMs?.p90 ?? null)}`,
        },
      ]}
    />
  );
}

/** Phiên bản đang dùng + lỗi gặp nhiều nhất — chỉ hiện khi đã có telemetry. */
export function StabilityDetails({ health }: { health: AppHealth }) {
  if (!hasTelemetry(health)) return null;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <VersionsGroup versions={health.versions} />
      <TopErrors top={health.top} />
    </div>
  );
}

function Bars({
  title,
  rows,
  total,
}: {
  title: string;
  rows: { label: string; users: number }[];
  total: number;
}) {
  return (
    <div>
      <h4 className="text-xs font-medium text-stone-600">{title}</h4>
      <ul className="mt-1.5 flex flex-col gap-1">
        {rows.map((row) => (
          <li
            key={row.label}
            className="grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-2 text-sm"
          >
            <span className="truncate tabular-nums text-stone-900">{row.label}</span>
            <span className="h-2 overflow-hidden rounded-full bg-stone-100">
              <span
                className="bg-admin-wine block h-full rounded-full opacity-75"
                style={{ width: `${(row.users / Math.max(1, total)) * 100}%` }}
              />
            </span>
            <span className="text-right tabular-nums text-stone-600">{row.users}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function VersionsGroup({ versions }: { versions: AppHealth['versions'] }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4">
      <div>
        <h3 className="text-sm font-semibold text-stone-900">Phiên bản đang dùng</h3>
        <p className="mt-0.5 text-xs text-stone-600">
          Theo phiên gần nhất của {versions.users} người dùng bản mới
        </p>
      </div>
      <Bars title="Bản app" rows={versions.appVersions} total={versions.users} />
      <Bars title="Nền tảng" rows={versions.platforms} total={versions.users} />
      <Bars title="Hệ điều hành" rows={versions.osVersions} total={versions.users} />
    </section>
  );
}

function TopErrors({ top }: { top: AppHealth['top'] }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-stone-900">Lỗi gặp nhiều nhất</h3>
      {top.errors.length === 0 && top.endpoints.length === 0 ? (
        <p className="mt-2 text-sm text-stone-600">Không có lỗi nào trong khoảng này.</p>
      ) : (
        <ul className="mt-2 divide-y divide-stone-100 text-sm">
          {top.errors.map((error) => (
            <li key={`${error.kind}${error.message}`} className="flex items-start gap-3 py-2">
              <span
                className={
                  error.kind === 'crash'
                    ? 'text-admin-red-text w-16 shrink-0 font-semibold'
                    : 'w-16 shrink-0 text-stone-600'
                }
              >
                {error.kind === 'crash' ? 'Crash' : 'Lỗi JS'}
              </span>
              <span className="min-w-0 flex-1 break-words font-mono text-xs leading-5 text-stone-900">
                {error.message}
              </span>
              <span className="shrink-0 text-right text-xs tabular-nums text-stone-600">
                {error.count} lần · {error.users} người
              </span>
            </li>
          ))}
          {top.endpoints.map((endpoint) => (
            <li
              key={`${endpoint.route}${endpoint.statusCode}`}
              className="flex items-start gap-3 py-2"
            >
              <span className="w-16 shrink-0 text-stone-600">API {endpoint.statusCode ?? ''}</span>
              <span className="min-w-0 flex-1 break-all font-mono text-xs leading-5 text-stone-900">
                {endpoint.route}
              </span>
              <span className="shrink-0 text-xs tabular-nums text-stone-600">
                {endpoint.count} lần
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
