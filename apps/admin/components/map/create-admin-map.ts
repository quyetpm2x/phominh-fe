import maplibregl from 'maplibre-gl';

import { mapStyleUrl, OPEN_FREE_MAP_STYLE_URL } from '@/lib/map-style';

const STYLE_URL = mapStyleUrl(process.env.NEXT_PUBLIC_GOONG_MAPTILES_KEY);
/** Chưa có dữ liệu thì mở bản đồ ở trung tâm Hà Nội — [kinh độ, vĩ độ]. */
export const HANOI_CENTER: [number, number] = [105.8542, 21.0285];

/**
 * Bản đồ MapLibre chuẩn của admin: nền Goong (khoá NEXT_PUBLIC_GOONG_MAPTILES_KEY), khoá sai / hết hạn thì tự chuyển
 * OpenFreeMap thay vì để trắng; nút +/- phóng to thu nhỏ ở góc phải; ghi nguồn bản đồ thu gọn.
 */
export function createAdminMap(container: HTMLElement): maplibregl.Map {
  const map = new maplibregl.Map({
    container,
    style: STYLE_URL,
    center: HANOI_CENTER,
    zoom: 12,
    attributionControl: { compact: true },
  });
  let fellBack = STYLE_URL === OPEN_FREE_MAP_STYLE_URL;
  map.on('error', () => {
    if (fellBack || map.isStyleLoaded()) return;
    fellBack = true;
    map.setStyle(OPEN_FREE_MAP_STYLE_URL);
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  return map;
}
