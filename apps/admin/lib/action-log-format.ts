// Nhật ký thao tác (A4): đổi mã thao tác của backend thành câu tiếng Việt + nhóm + mức độ, đọc metadata thành chi tiết.
// Thao tác lạ (backend thêm sau) vẫn hiện mã gốc, không vỡ trang. Không import runtime file lib khác để test node --test
// nạp trực tiếp được.
import type { Tone } from './types';

export type ActionCategory =
  'users' | 'content' | 'admins' | 'config' | 'money' | 'notify' | 'other';

export interface ActionLogItem {
  id: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  adminId: string;
  adminName: string;
  adminEmail: string;
}

export const CATEGORY_LABEL: Record<ActionCategory, string> = {
  users: 'Người dùng',
  content: 'Nội dung',
  admins: 'Tài khoản admin',
  config: 'Cấu hình',
  money: 'Tiền & ngân hàng',
  notify: 'Thông báo',
  other: 'Khác',
};

type Meta = { label: string; category: ActionCategory; tone: Tone };
const m = (label: string, category: ActionCategory, tone: Tone = 'neutral'): Meta => ({
  label,
  category,
  tone,
});

const ACTIONS: Record<string, Meta> = {
  create_admin: m('Tạo tài khoản admin', 'admins', 'ok'),
  update_admin_permissions: m('Sửa quyền admin', 'admins'),
  enable_2fa: m('Bật xác thực 2 lớp', 'admins', 'ok'),
  disable_2fa: m('Tắt xác thực 2 lớp', 'admins', 'warn'),
  reset_2fa: m('Đặt lại xác thực 2 lớp', 'admins', 'warn'),
  reset_password_via_cli: m('Đặt lại mật khẩu (dòng lệnh)', 'admins', 'warn'),
  reset_password_and_2fa_via_cli: m('Đặt lại mật khẩu và 2FA (dòng lệnh)', 'admins', 'warn'),
  revoke_trust_vote: m('Huỷ phiếu tin tưởng', 'users', 'warn'),
  revoke_session: m('Thu hồi 1 phiên đăng nhập', 'users', 'warn'),
  revoke_all_sessions: m('Thu hồi mọi phiên đăng nhập', 'users', 'bad'),
  hide_post: m('Ẩn bài đăng', 'content', 'bad'),
  hide_comment: m('Ẩn bình luận', 'content', 'bad'),
  report_remove_post: m('Gỡ bài theo báo cáo', 'content', 'bad'),
  report_hide_comment: m('Ẩn bình luận theo báo cáo', 'content', 'bad'),
  report_restore_content: m('Khôi phục nội dung', 'content', 'ok'),
  report_group_decision: m('Xử lý cả nhóm báo cáo', 'content', 'warn'),
  close_poll: m('Đóng khảo sát', 'content', 'warn'),
  cancel_event: m('Huỷ sự kiện', 'content', 'bad'),
  seed_post: m('Đăng bài khởi động', 'content'),
  update_config: m('Đổi cấu hình hệ thống', 'config', 'warn'),
  expedite_account_deletion: m('Xoá ngay tài khoản (bỏ thời gian chờ)', 'users', 'bad'),
  create_pilot_area: m('Tạo khu thí điểm', 'config'),
  update_pilot_area: m('Sửa khu thí điểm', 'config', 'warn'),
  set_pilot_area_active: m('Bật / tắt khu thí điểm', 'config', 'warn'),
  delete_legal_draft: m('Xoá bản nháp văn bản pháp lý', 'config', 'warn'),
  send_broadcast: m('Gửi thông báo hàng loạt', 'notify'),
  reveal_bank_account: m('Xem số tài khoản ngân hàng', 'money', 'warn'),
  verify_bank_account: m('Duyệt tài khoản ngân hàng', 'money', 'ok'),
  reject_bank_account: m('Từ chối tài khoản ngân hàng', 'money', 'bad'),
  process_payout: m('Chi tiền thưởng', 'money', 'warn'),
};

/** Đổi trạng thái tài khoản: nhãn theo trạng thái mới cho rõ việc gì đã xảy ra. */
const ACCOUNT_STATUS: Record<string, Meta> = {
  banned: m('Khoá tài khoản', 'users', 'bad'),
  restricted: m('Hạn chế tài khoản', 'users', 'warn'),
  active: m('Mở khoá tài khoản', 'users', 'ok'),
};

export function describeAction(log: Pick<ActionLogItem, 'action' | 'metadata'>): Meta {
  if (log.action === 'set_account_status') {
    const status = String(log.metadata?.status ?? '');
    return ACCOUNT_STATUS[status] ?? m('Đổi trạng thái tài khoản', 'users', 'warn');
  }
  return ACTIONS[log.action] ?? m(log.action, 'other');
}

const TARGETS: Record<string, string> = {
  user: 'Người dùng',
  admin: 'Admin',
  admin_user: 'Admin',
  post: 'Bài đăng',
  comment: 'Bình luận',
  message: 'Tin nhắn',
  trust_vote: 'Phiếu tin tưởng',
  pilot_area: 'Khu vực',
  bank_account: 'Tài khoản ngân hàng',
  config: 'Cấu hình',
  all_users: 'Toàn bộ người dùng',
  users: 'Người được chọn',
};

export const targetLabel = (type: string | null) => (type ? (TARGETS[type] ?? type) : null);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** UUID rút còn 8 ký tự đầu để quét nhanh (bản đầy đủ vẫn sao chép được); mã đọc được (khoá cấu hình…) giữ nguyên. */
export const shortId = (id: string) => (UUID.test(id) ? `${id.slice(0, 8)}…` : id);

/**
 * Mã thao tác thuộc 1 nhóm — gửi lên server để lọc theo nhóm. Nhóm "Khác" (mã lạ) không liệt kê được nên không có ở bộ
 * lọc; tìm theo chữ vẫn ra.
 */
export function actionsInCategory(category: ActionCategory): string[] {
  const codes = Object.keys(ACTIONS).filter((code) => ACTIONS[code]?.category === category);
  return category === 'users' ? ['set_account_status', ...codes] : codes;
}

const WEEKDAY: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  day: 'numeric',
  month: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
};

/**
 * Gom theo ngày (giờ Việt Nam), danh sách đã sắp mới trước. `label`: "Hôm nay", "Hôm qua", còn lại "Thứ Năm, 5/11/2026";
 * `detail`: thứ + ngày cho 2 nhóm gần nhất (để biết "hôm nay" là ngày nào), rỗng với nhóm cũ hơn.
 */
export function groupByDay<T extends { createdAt: string }>(
  logs: readonly T[],
  now: Date,
): { key: string; label: string; detail: string; items: T[] }[] {
  // Ngày theo giờ Việt Nam (UTC+7), không theo giờ máy.
  const dayKey = (d: Date) => new Date(d.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);
  const yesterday = new Date(now.getTime() - 86_400_000);
  const near: Record<string, string> = { [dayKey(now)]: 'Hôm nay', [dayKey(yesterday)]: 'Hôm qua' };
  const groups: { key: string; label: string; detail: string; items: T[] }[] = [];
  for (const log of logs) {
    const date = new Date(log.createdAt);
    const key = dayKey(date);
    let group = groups[groups.length - 1];
    if (!group || group.key !== key) {
      const label = near[key];
      group = label
        ? { key, label, detail: date.toLocaleDateString('vi-VN', WEEKDAY), items: [] }
        : {
            key,
            label: date.toLocaleDateString('vi-VN', {
              timeZone: 'Asia/Ho_Chi_Minh',
              ...WEEKDAY,
              year: 'numeric',
            }),
            detail: '',
            items: [],
          };
      groups.push(group);
    }
    group.items.push(log);
  }
  return groups;
}
