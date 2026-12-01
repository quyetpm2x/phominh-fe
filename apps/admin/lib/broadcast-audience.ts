// Người nhận thông báo hàng loạt (A6): toàn bộ / người có Nhà trong 1 khu / chọn từng người. Khớp BroadcastAudienceDto ở
// backend (chỉ gửi pilotAreaId HOẶC userIds; bỏ trống cả hai = toàn bộ).

export type AudienceMode = 'all' | 'area' | 'users';

/** Khớp MAX_BROADCAST_PICKED_USERS ở backend. */
export const MAX_PICKED_USERS = 200;

export interface BroadcastAudience {
  pilotAreaId?: string;
  userIds?: string[];
}

export function broadcastAudience(
  mode: AudienceMode,
  areaId: string,
  pickedIds: readonly string[],
): BroadcastAudience {
  if (mode === 'users') return { userIds: [...pickedIds] };
  if (mode === 'area') return { pilotAreaId: areaId };
  return {};
}

/** Đủ thông tin người nhận để xem trước/gửi: theo khu phải chọn khu, chọn từng người phải có ít nhất 1 người. */
export function audienceReady(mode: AudienceMode, areaId: string, pickedCount: number): boolean {
  if (mode === 'area') return areaId !== '';
  if (mode === 'users') return pickedCount > 0;
  return true;
}

/** Thêm 1 người vào danh sách đã chọn: bỏ qua nếu đã có hoặc đã đủ trần. */
export function addPicked<T extends { id: string }>(list: readonly T[], user: T): T[] {
  if (list.some((item) => item.id === user.id) || list.length >= MAX_PICKED_USERS) return [...list];
  return [...list, user];
}
