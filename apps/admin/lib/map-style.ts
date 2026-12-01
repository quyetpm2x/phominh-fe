// Kiểu bản đồ MapLibre — cùng nguồn với app mobile (src/components/map/mapStyle.ts): có khoá Goong Maptiles thì dùng bản
// đồ vector Goong (dữ liệu Việt Nam, tên đường tiếng Việt), chưa có thì tạm dùng OpenFreeMap (miễn phí, không cần khoá).
const GOONG_STYLE_URL = 'https://tiles.goong.io/assets/goong_map_web.json';
export const OPEN_FREE_MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

export function mapStyleUrl(goongKey: string | undefined): string {
  const key = goongKey?.trim();
  return key ? `${GOONG_STYLE_URL}?api_key=${encodeURIComponent(key)}` : OPEN_FREE_MAP_STYLE_URL;
}
