import type { ScreenId } from './types';

export interface NavItem {
  id: ScreenId;
  name: string;
  href: string;
  /** Quyền backend đòi cho API chính của trang; mảng = có 1 trong các quyền là đủ. Không ghi = ai cũng xem được. */
  permission?: string | string[];
  /** Chỉ Owner (backend dùng OwnerOnlyGuard, không cấp qua checkbox). */
  ownerOnly?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/** Các nhóm thống kê G1–G8 là tab của 1 trang duy nhất, chọn bằng ?tab= (G9/G10 là trang riêng). */
export const ANALYTICS_PATH = '/analytics';
export const ANALYTICS_TABS = ['G1', 'G2', 'G3', 'G4', 'G5', 'G7', 'G8'] as const;
export type AnalyticsTab = (typeof ANALYTICS_TABS)[number];

/** ?tab= sai/thiếu → tab đầu (G1). Không phân biệt hoa thường. */
export function analyticsTab(raw: string | null | undefined): AnalyticsTab {
  const id = raw?.toUpperCase();
  return (ANALYTICS_TABS as readonly string[]).includes(id ?? '') ? (id as AnalyticsTab) : 'G1';
}

export function analyticsHref(tab: AnalyticsTab): string {
  return `${ANALYTICS_PATH}?tab=${tab.toLowerCase()}`;
}

/**
 * Đường dẫn (có thể kèm ?query) → khoá so với HREF. Riêng /analytics: mỗi tab là 1 mục menu, quyền riêng (G8 chỉ
 * Owner), nên khoá gồm cả tab. Trang khác bỏ query.
 */
function canonicalPath(href: string): string {
  const [rawPath = '', query = ''] = href.split('?');
  const path = rawPath.replace(/\/+$/, '') || '/';
  if (path !== ANALYTICS_PATH) return path;
  return analyticsHref(analyticsTab(new URLSearchParams(query).get('tab')));
}

const HREF: Record<ScreenId, string> = {
  A1: '/login',
  A2: '/',
  A3: '/admin-accounts',
  A4: '/admin-accounts/action-log',
  A5: '/system-config',
  A6: '/broadcast',
  A7: '/admin-accounts/security',
  A8: '/user-density',
  B1: '/reports/b1',
  B2: '/reports/b2',
  B4: '/reports/b4',
  B6: '/reports/b6',
  C1: '/users/c1',
  C2: '/users/c2',
  C3: '/users/c3',
  C4: '/users/c4',
  C5: '/users/c5',
  C7: '/users/c7',
  C8: '/users/c8',
  E1: '/content-ops/e1',
  E2: '/content-ops/e2',
  E3: '/content-ops/e3',
  E4: '/content-ops/e4',
  F1: '/legal/f1',
  F2: '/legal/f2',
  F3: '/legal/f3',
  G1: analyticsHref('G1'),
  G2: analyticsHref('G2'),
  G3: analyticsHref('G3'),
  G4: analyticsHref('G4'),
  G5: analyticsHref('G5'),
  G7: analyticsHref('G7'),
  G8: analyticsHref('G8'),
  G9: '/user-activity',
  G10: '/analytics/product',
  G11: '/analytics/growth',
  H1: '/marketing-leads',
  I1: '/payments',
  I2: '/leaderboard-snapshots',
  J1: '/posts',
};

export function screenHref(id: ScreenId): string {
  return HREF[id];
}

const PATH_TO_SCREEN = Object.fromEntries(
  (Object.entries(HREF) as [ScreenId, string][]).map(([id, href]) => [href, id]),
) as Record<string, ScreenId>;

/** `href` có thể kèm ?query (cần cho /analytics?tab=…). */
export function screenIdForPath(href: string): ScreenId | undefined {
  return PATH_TO_SCREEN[canonicalPath(href)];
}

// Ported từ NAV trong Admin.dc.html.
export const NAV: NavGroup[] = [
  {
    label: 'A · Truy cập & Tổng quan',
    items: [
      { id: 'A2', name: 'Dashboard tổng quan', href: HREF.A2 },
      { id: 'A8', name: 'Bản đồ mật độ người dùng', href: HREF.A8, permission: 'view_analytics' },
      { id: 'A3', name: 'Tài khoản & phân quyền', href: HREF.A3, permission: 'manage_admins' },
      { id: 'A4', name: 'Nhật ký thao tác', href: HREF.A4, permission: 'view_admin_action_log' },
      { id: 'A5', name: 'Cấu hình hệ thống', href: HREF.A5, permission: 'manage_system_config' },
      { id: 'A6', name: 'Thông báo hàng loạt', href: HREF.A6, permission: 'send_broadcast' },
      { id: 'A7', name: 'Bảo mật tài khoản', href: HREF.A7 },
    ],
  },
  {
    label: 'B · Report & Kiểm duyệt',
    items: [
      { id: 'B1', name: 'Report bài đăng', href: HREF.B1, permission: 'moderate_posts' },
      { id: 'B2', name: 'Report bình luận', href: HREF.B2, permission: 'moderate_comments_public' },
      { id: 'B6', name: 'Report tin nhắn', href: HREF.B6, permission: 'moderate_messages' },
    ],
  },
  {
    label: 'C · Người dùng & Uy tín',
    items: [
      {
        id: 'C7',
        name: 'Tra cứu',
        href: HREF.C7,
        permission: ['reveal_anonymous_identity', 'view_users'],
      },
      { id: 'C1', name: 'Danh sách người dùng', href: HREF.C1, permission: 'view_users' },
      { id: 'C4', name: 'Tín hiệu gian lận', href: HREF.C4, permission: 'view_fraud_signals' },
      { id: 'C5', name: 'Khoá & hạn chế tài khoản', href: HREF.C5, permission: 'manage_user_lock' },
    ],
  },
  {
    label: 'E · Vận hành cộng đồng',
    items: [
      { id: 'E1', name: 'Đăng bài khởi động thủ công', href: HREF.E1, permission: 'seed_content' },
      {
        id: 'E2',
        name: 'Quản lý khu vực thí điểm',
        href: HREF.E2,
        permission: 'manage_pilot_areas',
      },
      {
        id: 'E4',
        name: 'Quản lý cộng tác viên',
        href: HREF.E4,
        permission: 'manage_collaborators',
      },
    ],
  },
  {
    label: 'F · Pháp lý & Tuân thủ',
    items: [
      { id: 'F1', name: 'Điều khoản & chính sách', href: HREF.F1, permission: 'manage_legal_docs' },
      { id: 'F2', name: 'Yêu cầu xóa dữ liệu', href: HREF.F2, permission: 'manage_data_deletion' },
      {
        id: 'F3',
        name: 'Log truy cập dữ liệu',
        href: HREF.F3,
        permission: 'view_sensitive_access_log',
      },
    ],
  },
  {
    label: 'G · Thống kê & Phân tích',
    items: [
      { id: 'G1', name: 'Tỉ lệ thấy bài mới', href: HREF.G1, permission: 'view_analytics' },
      { id: 'G2', name: 'Sức khỏe nội dung', href: HREF.G2, permission: 'view_analytics' },
      { id: 'G3', name: 'Tăng trưởng & kích hoạt', href: HREF.G3, permission: 'view_analytics' },
      { id: 'G4', name: 'Giữ chân người dùng', href: HREF.G4, permission: 'view_analytics' },
      { id: 'G5', name: 'Tương tác nội dung', href: HREF.G5, permission: 'view_analytics' },
      { id: 'G7', name: 'An toàn & kiểm duyệt', href: HREF.G7, permission: 'view_analytics' },
      { id: 'G8', name: 'Chi phí vận hành', href: HREF.G8, ownerOnly: true },
      { id: 'G9', name: 'Hoạt động người dùng', href: HREF.G9, permission: 'view_analytics' },
      { id: 'G10', name: 'Chỉ số sản phẩm', href: HREF.G10, permission: 'view_analytics' },
      { id: 'G11', name: 'Chỉ số tăng trưởng', href: HREF.G11, permission: 'view_analytics' },
    ],
  },
  {
    label: 'H · Marketing',
    items: [
      {
        id: 'H1',
        name: 'Liên hệ từ web',
        href: HREF.H1,
        permission: 'manage_marketing_leads',
      },
    ],
  },
  {
    label: 'I · Thanh toán',
    items: [
      { id: 'I1', name: 'Rút tiền & ngân hàng', href: HREF.I1, permission: 'manage_payouts' },
      { id: 'I2', name: 'Bảng xếp hạng thưởng', href: HREF.I2, permission: 'manage_payouts' },
    ],
  },
  {
    label: 'J · Nội dung',
    items: [{ id: 'J1', name: 'Quản lý bài đăng', href: HREF.J1, permission: 'view_posts' }],
  },
];

type Access = { can: (key: string) => boolean; isOwner: boolean } | null;

/** Admin có được mở mục này không. `access` null = chưa biết quyền → chỉ mục không cần quyền. */
export function itemAllowed(item: NavItem, access: Access): boolean {
  if (item.ownerOnly) return access?.isOwner ?? false;
  if (!item.permission) return true;
  if (!access) return false;
  const keys = Array.isArray(item.permission) ? item.permission : [item.permission];
  return keys.some((key) => access.can(key));
}

/**
 * Mục menu sở hữu 1 đường dẫn (có thể kèm ?query): khớp tiền tố dài nhất ("/admin-accounts/action-log" → A4, không
 * phải A3).
 */
export function navItemForPath(href: string): NavItem | undefined {
  const path = canonicalPath(href);
  let best: NavItem | undefined;
  for (const item of NAV.flatMap((group) => group.items)) {
    const match =
      item.href === '/' ? path === '/' : path === item.href || path.startsWith(`${item.href}/`);
    if (match && (!best || item.href.length > best.href.length)) best = item;
  }
  return best;
}

/** Chặn mở trang bằng URL khi thiếu quyền. Đường dẫn không thuộc menu nào (trang phụ, /no-access…) thì cho qua. */
export function canOpenPath(
  href: string,
  permissions: { isOwner: boolean; permissions: string[] },
) {
  const item = navItemForPath(href);
  if (!item) return true;
  return itemAllowed(item, {
    isOwner: permissions.isOwner,
    can: (key) => permissions.isOwner || permissions.permissions.includes(key),
  });
}
