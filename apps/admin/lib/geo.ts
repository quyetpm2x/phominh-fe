// Toạ độ cho MapLibre luôn là [kinh độ, vĩ độ].
// Không import gì để node --test nạp trực tiếp được.

const EARTH_RADIUS_KM = 6371;
const KM_PER_DEGREE_LAT = 111.32;
const RING_POINTS = 64;

export interface GeoCircle {
  lat: number;
  lng: number;
  radiusKm: number;
}

export type LngLatBounds = [[number, number], [number, number]];

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Đa giác 64 điểm để vẽ đúng bán kính thật ở mọi mức phóng. */
export function circleRing(circle: GeoCircle): [number, number][] {
  const dLat = circle.radiusKm / KM_PER_DEGREE_LAT;
  const dLng = dLat / Math.cos((circle.lat * Math.PI) / 180);
  return Array.from({ length: RING_POINTS + 1 }, (_, i) => {
    const angle = (2 * Math.PI * (i % RING_POINTS)) / RING_POINTS;
    return [circle.lng + dLng * Math.cos(angle), circle.lat + dLat * Math.sin(angle)];
  });
}

/** Tính cả bán kính; không có vòng nào thì null. */
export function circlesBounds(circles: readonly GeoCircle[]): LngLatBounds | null {
  if (circles.length === 0) return null;
  let [west, south, east, north] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const c of circles) {
    const dLat = c.radiusKm / KM_PER_DEGREE_LAT;
    const dLng = dLat / Math.cos((c.lat * Math.PI) / 180);
    west = Math.min(west, c.lng - dLng);
    east = Math.max(east, c.lng + dLng);
    south = Math.min(south, c.lat - dLat);
    north = Math.max(north, c.lat + dLat);
  }
  return [
    [west, south],
    [east, north],
  ];
}
