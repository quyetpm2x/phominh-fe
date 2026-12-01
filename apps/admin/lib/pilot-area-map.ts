import { circleRing, type GeoCircle } from './geo.ts';

export interface MapAreaItem extends GeoCircle {
  id: string;
  name: string;
  isActive: boolean;
  userCount: number;
  postCount: number;
}

/** Các khu thành đa giác GeoJSON cho MapLibre; khu đang sửa (`hiddenId`) bỏ ra vì đã có vòng xem trước thay chỗ. */
export function areaFeatures(
  areas: readonly MapAreaItem[],
  focusId: string | null,
  hiddenId: string | null = null,
) {
  return {
    type: 'FeatureCollection' as const,
    features: areas
      .filter((area) => area.id !== hiddenId)
      .map((area) => ({
        type: 'Feature' as const,
        geometry: { type: 'Polygon' as const, coordinates: [circleRing(area)] },
        properties: {
          id: area.id,
          name: area.name,
          active: area.isActive,
          focused: area.id === focusId,
          users: area.userCount,
          posts: area.postCount,
        },
      })),
  };
}

/** Vòng xem trước + chấm tâm của khu đang tạo / sửa; chưa có tâm hợp lệ thì rỗng. */
export function draftFeatures(draft: GeoCircle | null) {
  return {
    type: 'FeatureCollection' as const,
    features: draft
      ? [
          {
            type: 'Feature' as const,
            geometry: { type: 'Polygon' as const, coordinates: [circleRing(draft)] },
            properties: { kind: 'ring' },
          },
          {
            type: 'Feature' as const,
            geometry: { type: 'Point' as const, coordinates: [draft.lng, draft.lat] },
            properties: { kind: 'center' },
          },
        ]
      : [],
  };
}
