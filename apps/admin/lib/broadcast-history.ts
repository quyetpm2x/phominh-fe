// Lịch sử thông báo hàng loạt (A6) — phần thuần để test bằng node --test.

export interface BroadcastHistoryItem {
  id: string;
  sentAt: string;
  adminName: string;
  title: string;
  body: string;
  audience: 'all_users' | 'pilot_area' | 'users' | string;
  areaName: string | null;
  recipients: number;
  delivered: number;
  /** Bỏ cuộc sau 3 lần lỗi. */
  failed: number;
  read: number;
  /** Hàng đợi đã xử lý xong mọi người nhận. */
  finished: boolean;
  /** Đợt gửi trước khi có hàng đợi bền — số đã nhận chỉ là ước tính. */
  legacy: boolean;
}

/** Gửi tới ai, dạng đọc được. */
export function audienceLabel(
  item: Pick<BroadcastHistoryItem, 'audience' | 'areaName' | 'recipients'>,
): string {
  if (item.audience === 'pilot_area') return `Khu ${item.areaName ?? '(đã xoá)'}`;
  if (item.audience === 'users')
    return `${item.recipients.toLocaleString('vi-VN')} người được chọn`;
  return 'Toàn bộ';
}

export type DeliveryState = 'done' | 'sending' | 'failed' | 'short';

/**
 * Trạng thái gửi: hàng đợi chưa xong → 'sending'; xong mà có người lỗi → 'failed'; đủ → 'done'. Đợt cũ (trước hàng đợi
 * bền) mà còn thiếu → 'short' (bị ngắt giữa chừng, không gửi tiếp được).
 */
export function deliveryState(
  item: Pick<BroadcastHistoryItem, 'recipients' | 'delivered' | 'failed' | 'finished' | 'legacy'>,
): DeliveryState {
  if (!item.finished) return 'sending';
  if (item.failed > 0) return 'failed';
  return item.delivered >= item.recipients ? 'done' : 'short';
}

/** Còn đợt đang gửi → trang tự tải lại để thấy tiến độ. */
export const anySending = (items: readonly Pick<BroadcastHistoryItem, 'finished'>[]) =>
  items.some((item) => !item.finished);

/** % đã đọc trên số đã nhận; chưa ai nhận → null. */
export const readRate = (item: Pick<BroadcastHistoryItem, 'delivered' | 'read'>) =>
  item.delivered > 0 ? Math.round((item.read / item.delivered) * 100) : null;
