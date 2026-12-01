// Không import runtime file lib khác để node --test nạp trực tiếp được.
import type { Tone } from './types';

export interface AuditLogItem {
  id: string;
  adminName: string;
  adminEmail: string;
  dataType: string;
  targetId: string;
  reason: string | null;
  createdAt: string;
}

export interface DataTypeMeta {
  label: string;
  action: string;
  target: string;
  /** Tin nhắn riêng và lộ danh tính ẩn danh nặng hơn xem hồ sơ. */
  tone: Tone;
}

// Khớp các dataType backend ghi vào SensitiveDataAccessLog (reports, admin-user-queries, admin-oversight).
export const DATA_TYPES: Record<string, DataTypeMeta> = {
  private_message: {
    label: 'Tin nhắn riêng',
    action: 'Đọc tin nhắn bị báo cáo',
    target: 'Tin nhắn',
    tone: 'bad',
  },
  anonymous_post: {
    label: 'Danh tính bài ẩn danh',
    action: 'Tra người viết bài ẩn danh',
    target: 'Bài',
    tone: 'warn',
  },
  anonymous_comment: {
    label: 'Danh tính bình luận ẩn danh',
    action: 'Tra người viết bình luận ẩn danh',
    target: 'Bình luận',
    tone: 'warn',
  },
  user_detail: {
    label: 'Hồ sơ người dùng',
    action: 'Mở hồ sơ người dùng',
    target: 'Người dùng',
    tone: 'neutral',
  },
};

/** Loại lạ (backend thêm sau) vẫn hiện mã gốc, không vỡ trang. */
export function dataTypeMeta(dataType: string): DataTypeMeta {
  return (
    DATA_TYPES[dataType] ?? { label: dataType, action: dataType, target: 'Mã', tone: 'neutral' }
  );
}

// Lý do hệ thống tự ghi khi mở modal hồ sơ: hiện nhạt, không đặt trong ngoặc kép như lý do admin gõ.
const SYSTEM_REASONS = new Set(['Mở hồ sơ người dùng từ web admin']);

export function isSystemReason(reason: string | null): boolean {
  return reason === null || SYSTEM_REASONS.has(reason.trim());
}

export interface AccessLogEntry extends AuditLogItem {
  /** Các lần xem gộp vào dòng này (mới nhất trước), gồm cả chính nó. */
  times: string[];
}

/**
 * Gộp các dòng liền nhau cùng admin, loại, đối tượng và lý do. Chỉ gộp các lần nằm sát nhau
 * nên không lần xem nào bị giấu.
 */
export function collapseRepeats(logs: readonly AuditLogItem[]): AccessLogEntry[] {
  const out: AccessLogEntry[] = [];
  for (const log of logs) {
    const last = out[out.length - 1];
    if (
      last &&
      last.adminEmail === log.adminEmail &&
      last.dataType === log.dataType &&
      last.targetId === log.targetId &&
      (last.reason ?? '') === (log.reason ?? '') &&
      sameVnDay(last.createdAt, log.createdAt)
    ) {
      last.times.push(log.createdAt);
    } else {
      out.push({ ...log, times: [log.createdAt] });
    }
  }
  return out;
}

const vnDay = (iso: string) =>
  new Date(new Date(iso).getTime() + 7 * 3_600_000).toISOString().slice(0, 10);

function sameVnDay(a: string, b: string): boolean {
  return vnDay(a) === vnDay(b);
}
