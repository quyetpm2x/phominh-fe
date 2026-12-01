'use client';

import { cn } from '@pho-minh/ui';
import dynamic from 'next/dynamic';
import * as React from 'react';

import { FullscreenButton } from './fullscreen-button';

import { AdminError } from '@/components/admin-error';
import { SkeletonBlock } from '@/components/admin-loading';
import { useAdminResource } from '@/hooks/useAdminResource';
import { useFullscreen } from '@/hooks/useFullscreen';
import { PILOT_AREA_OPTIONS_PATH, type PilotAreaOption } from '@/hooks/usePilotAreas';
import type { UserDensity } from '@/lib/user-density';

const MapSkeleton = () => (
  <div
    role="status"
    aria-label="Đang tải bản đồ"
    className="h-full w-full bg-stone-100 motion-safe:animate-pulse"
  />
);

// MapLibre đụng tới `window` ngay khi nạp → chỉ nạp trên trình duyệt.
const UserDensityMap = dynamic(() => import('./user-density-map'), {
  ssr: false,
  loading: MapSkeleton,
});

const fmt = (n: number) => n.toLocaleString('vi-VN');

// Bản đồ mật độ người dùng (A8, mục con của Tổng quan). Khung cao vừa khít phần còn lại của màn hình (trừ thanh trên
// và lề trang) để không thừa khoảng trắng hay phải cuộn; nút "Toàn màn hình" phóng cả khung lên toàn màn hình. Backend
// gom vị trí "Nhà" theo ô lưới trong SQL và ẩn ô quá thưa, nên trang này không bao giờ nhận vị trí của 1 người cụ thể.
export function UserDensityPanel() {
  const density = useAdminResource<UserDensity>('/api/admin/analytics/user-density');
  const areas = useAdminResource<PilotAreaOption[]>(PILOT_AREA_OPTIONS_PATH);
  const data = density.data;
  const activeAreas = React.useMemo(
    () => (areas.data ?? []).filter((area) => area.isActive),
    [areas.data],
  );
  // Khu thí điểm chỉ là lớp phụ — lỗi tải khu vẫn vẽ bản đồ, không chờ mãi.
  const areasReady = areas.data !== null || !!areas.error;
  const fullscreen = useFullscreen<HTMLElement>();

  return (
    <section
      ref={fullscreen.ref}
      className={cn(
        'flex flex-col overflow-hidden bg-white',
        fullscreen.active
          ? 'fixed inset-0 z-50 h-dvh'
          : 'h-[calc(100dvh-8.25rem)] min-h-[28rem] rounded-xl border border-stone-200',
      )}
    >
      <header className="flex flex-none items-start gap-4 border-b border-stone-200 px-5 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold tabular-nums text-stone-900">
            {data ? (
              `${fmt(data.usersWithHome)} người đã đặt Nhà · ${fmt(data.cells.length)} ô có người`
            ) : density.loading ? (
              <SkeletonBlock label="Đang tải số liệu" className="h-4 w-60 align-middle" />
            ) : (
              'Theo vị trí Nhà'
            )}
          </p>
          {data ? (
            <p className="mt-0.5 text-xs text-stone-600">
              Gom theo ô {fmt(data.cellKm * 1000)}m; chấm càng to, càng đậm là càng đông. Viền nét
              đứt là khu thí điểm. Ô dưới {data.minUsers} người được ẩn
              {data.hiddenUsers > 0 ? ` (${fmt(data.hiddenUsers)} người)` : ''} để không lộ nhà
              riêng.
            </p>
          ) : null}
          <AdminError message={density.error} />
        </div>
        {data ? <FullscreenButton active={fullscreen.active} onToggle={fullscreen.toggle} /> : null}
      </header>
      <div className="min-h-0 flex-1">
        {data && areasReady ? (
          <UserDensityMap cells={data.cells} areas={activeAreas} />
        ) : density.error ? null : (
          <MapSkeleton />
        )}
      </div>
    </section>
  );
}
