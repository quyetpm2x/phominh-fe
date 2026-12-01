// Logic thuần của form tạo/sửa khu vực thí điểm (E2). Không import gì để test chạy thẳng bằng node --test.
// Giới hạn khớp CreatePilotAreaDto ở backend: tên ≥ 2 ký tự, vĩ độ ±90, kinh độ ±180, bán kính 0,5–20 km, số dân ước
// tính (không bắt buộc) là số nguyên 1–10 triệu.

export interface PilotAreaValue {
  name: string;
  lat: number;
  lng: number;
  radiusKm: number;
  /** Số dân ước tính trong khu — mẫu số tỉ lệ thâm nhập (G11); null = chưa nhập. */
  estimatedResidents: number | null;
}

/** Nội dung các ô đang gõ (chuỗi thô). */
export type PilotAreaDraft = Record<keyof PilotAreaValue, string>;

export type PilotAreaErrors = Partial<Record<keyof PilotAreaValue, string>>;

export const RADIUS_MIN_KM = 0.5;
export const RADIUS_MAX_KM = 20;

export const RESIDENTS_MAX = 10_000_000;

export const EMPTY_DRAFT: PilotAreaDraft = {
  name: '',
  lat: '',
  lng: '',
  radiusKm: '2',
  estimatedResidents: '',
};

/** Số dân gõ tay: bỏ dấu chấm / phẩy / khoảng trắng phân nhóm ("25.000"). Trống → null; sai → NaN. */
export function parseResidents(text: string): number | null {
  const digits = text.replace(/[\s.,]/g, '');
  if (!digits) return null;
  return /^\d+$/.test(digits) ? Number(digits) : Number.NaN;
}

function residentsError(value: number | null): string | null {
  if (value === null) return null;
  if (!Number.isInteger(value) || value < 1 || value > RESIDENTS_MAX)
    return 'Số dân ước tính là số nguyên từ 1 tới 10 triệu, hoặc để trống';
  return null;
}

/** Số thập phân admin gõ: nhận cả dấu phẩy kiểu Việt ("10,7769"). Trống / chữ → null. */
export function parseDecimal(text: string): number | null {
  const value = text.trim().replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(value)) return null;
  return Number(value);
}

/**
 * Dán cả cặp "10.7769, 106.7009" (chép từ Google Maps) vào 1 ô → tách thành [vĩ độ, kinh độ]. Dấu phẩy phải có
 * khoảng trắng theo sau, để "10,7769" (1 số kiểu Việt) không bị hiểu nhầm là 1 cặp.
 */
export function splitCoordinatePair(text: string): [string, string] | null {
  const match = /^\s*(-?\d+(?:\.\d+)?)(?:\s*;\s*|\s*,\s+|\s+)(-?\d+(?:\.\d+)?)\s*$/.exec(text);
  return match?.[1] && match[2] ? [match[1], match[2]] : null;
}

/** Hiện số kiểu vi-VN (dấu phẩy thập phân) — parseDecimal đọc lại được. */
export function formatDecimal(value: number, maxDigits = 6): string {
  return value.toLocaleString('vi-VN', { maximumFractionDigits: maxDigits, useGrouping: false });
}

export function draftFromArea(area: PilotAreaValue): PilotAreaDraft {
  return {
    name: area.name,
    // Toạ độ giữ dấu chấm như Google Maps để chép qua lại không phải sửa tay.
    lat: String(area.lat),
    lng: String(area.lng),
    radiusKm: formatDecimal(area.radiusKm, 2),
    estimatedResidents:
      area.estimatedResidents === null ? '' : area.estimatedResidents.toLocaleString('vi-VN'),
  };
}

function rangeError(value: number | null, min: number, max: number, label: string): string | null {
  if (value === null) return `Nhập ${label.toLowerCase()} dạng số`;
  if (value < min || value > max) {
    return `${label} phải trong khoảng ${formatDecimal(min)} đến ${formatDecimal(max)}`;
  }
  return null;
}

export function parseAreaDraft(
  draft: PilotAreaDraft,
): { value: PilotAreaValue; errors: null } | { value: null; errors: PilotAreaErrors } {
  const name = draft.name.trim();
  const lat = parseDecimal(draft.lat);
  const lng = parseDecimal(draft.lng);
  const radiusKm = parseDecimal(draft.radiusKm);
  const estimatedResidents = parseResidents(draft.estimatedResidents);
  const found: [keyof PilotAreaValue, string | null][] = [
    ['name', name.length < 2 ? 'Tên khu vực cần ít nhất 2 ký tự' : null],
    ['lat', rangeError(lat, -90, 90, 'Vĩ độ')],
    ['lng', rangeError(lng, -180, 180, 'Kinh độ')],
    ['radiusKm', rangeError(radiusKm, RADIUS_MIN_KM, RADIUS_MAX_KM, 'Bán kính')],
    ['estimatedResidents', residentsError(estimatedResidents)],
  ];
  const errors: PilotAreaErrors = {};
  for (const [field, message] of found) if (message) errors[field] = message;
  if (Object.keys(errors).length > 0) return { value: null, errors };
  return {
    value: { name, lat: lat!, lng: lng!, radiusKm: radiusKm!, estimatedResidents },
    errors: null,
  };
}

/** Chỉ các trường khác bản gốc — gửi PATCH đúng những gì đã sửa. */
export function changedFields(
  original: PilotAreaValue,
  next: PilotAreaValue,
): Partial<PilotAreaValue> {
  const patch: Partial<PilotAreaValue> = {};
  if (next.name !== original.name) patch.name = next.name;
  if (next.lat !== original.lat) patch.lat = next.lat;
  if (next.lng !== original.lng) patch.lng = next.lng;
  if (next.radiusKm !== original.radiusKm) patch.radiusKm = next.radiusKm;
  if (next.estimatedResidents !== original.estimatedResidents)
    patch.estimatedResidents = next.estimatedResidents;
  return patch;
}

/** Đổi tâm hoặc bán kính = đổi ai thuộc khu → cần xác nhận trước khi lưu. */
export function isLocationChange(patch: Partial<PilotAreaValue>): boolean {
  return patch.lat !== undefined || patch.lng !== undefined || patch.radiusKm !== undefined;
}

export function formatCenter(area: Pick<PilotAreaValue, 'lat' | 'lng'>): string {
  return `${area.lat.toFixed(4)}, ${area.lng.toFixed(4)}`;
}

/**
 * Vòng xem trước trên bản đồ khi đang gõ: cần tâm hợp lệ; bán kính chưa hợp lệ thì kẹp vào 0,5–20 km (đang gõ dở
 * "0," vẫn thấy vòng). Tâm chưa hợp lệ → null (chưa vẽ gì).
 */
export function draftCircle(
  draft: PilotAreaDraft,
): { lat: number; lng: number; radiusKm: number } | null {
  const lat = parseDecimal(draft.lat);
  const lng = parseDecimal(draft.lng);
  if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  const radius = parseDecimal(draft.radiusKm) ?? RADIUS_MIN_KM;
  return { lat, lng, radiusKm: Math.min(RADIUS_MAX_KM, Math.max(RADIUS_MIN_KM, radius)) };
}

/** Toạ độ bấm trên bản đồ → chuỗi cho ô nhập (6 chữ số ≈ 0,1 m, dấu chấm như Google Maps). */
export function coordinateText(value: number): string {
  return String(Math.round(value * 1e6) / 1e6);
}
