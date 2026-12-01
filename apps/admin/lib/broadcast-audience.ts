// Khớp BroadcastAudienceDto: chỉ gửi pilotAreaId hoặc userIds, bỏ trống cả hai là gửi toàn bộ.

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

export function audienceReady(mode: AudienceMode, areaId: string, pickedCount: number): boolean {
  if (mode === 'area') return areaId !== '';
  if (mode === 'users') return pickedCount > 0;
  return true;
}

export function addPicked<T extends { id: string }>(list: readonly T[], user: T): T[] {
  if (list.some((item) => item.id === user.id) || list.length >= MAX_PICKED_USERS) return [...list];
  return [...list, user];
}
