import { circleRing, distanceKm } from './geo.ts';

export interface DensityCell {
  /** Tâm ô lưới — không phải vị trí của ai. */
  lat: number;
  lng: number;
  users: number;
  active7d: number;
}

export interface UserDensity {
  cellKm: number;
  minUsers: number;
  cells: DensityCell[];
  usersWithHome: number;
  hiddenUsers: number;
}

export interface MapArea {
  name: string;
  lat: number;
  lng: number;
  radiusKm: number;
}

const MIN_RADIUS_PX = 6;
const MAX_RADIUS_PX = 28;

/** Bán kính chấm (px) theo căn bậc hai số người — diện tích chấm tỉ lệ với số người, ô đông nhất to nhất. */
export function dotRadius(users: number, maxUsers: number): number {
  if (maxUsers <= 0) return MIN_RADIUS_PX;
  const ratio = Math.sqrt(Math.min(users, maxUsers) / maxUsers);
  return Math.round(MIN_RADIUS_PX + (MAX_RADIUS_PX - MIN_RADIUS_PX) * ratio);
}

/** Độ đậm màu chấm theo tỉ lệ số người so với ô đông nhất (0,35 → 0,85). */
export function dotOpacity(users: number, maxUsers: number): number {
  if (maxUsers <= 0) return 0.35;
  return Math.round((0.35 + 0.5 * Math.min(users / maxUsers, 1)) * 100) / 100;
}

/** Khu thí điểm gần nhất có chứa tâm ô, không nằm trong khu nào thì null. */
export function areaOfCell(cell: DensityCell, areas: readonly MapArea[]): MapArea | null {
  let best: { area: MapArea; km: number } | null = null;
  for (const area of areas) {
    const km = distanceKm(cell, area);
    if (km <= area.radiusKm && (!best || km < best.km)) best = { area, km };
  }
  return best?.area ?? null;
}

/** Khung bản đồ ôm mọi ô có người, dạng MapLibre [[tây, nam], [đông, bắc]]; chưa có ô nào thì null. */
export function densityBounds(
  cells: readonly DensityCell[],
): [[number, number], [number, number]] | null {
  if (cells.length === 0) return null;
  const lats = cells.map((c) => c.lat);
  const lngs = cells.map((c) => c.lng);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}

/** Chấm mật độ dạng GeoJSON cho MapLibre: bán kính, độ đậm và khu thí điểm tính sẵn trong properties. */
export function densityFeatures(cells: readonly DensityCell[], areas: readonly MapArea[]) {
  const maxUsers = Math.max(0, ...cells.map((c) => c.users));
  return {
    type: 'FeatureCollection' as const,
    features: cells.map((cell) => ({
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: [cell.lng, cell.lat] },
      properties: {
        users: cell.users,
        active7d: cell.active7d,
        radius: dotRadius(cell.users, maxUsers),
        opacity: dotOpacity(cell.users, maxUsers),
        area: areaOfCell(cell, areas)?.name ?? null,
      },
    })),
  };
}

/** Vòng khu thí điểm thành đa giác GeoJSON để vẽ viền đúng bán kính thật trên mọi mức phóng. */
export function areaRings(areas: readonly MapArea[]) {
  return {
    type: 'FeatureCollection' as const,
    features: areas.map((area) => ({
      type: 'Feature' as const,
      geometry: { type: 'Polygon' as const, coordinates: [circleRing(area)] },
      properties: { name: area.name },
    })),
  };
}
