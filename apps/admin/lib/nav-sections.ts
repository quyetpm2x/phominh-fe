import { NAV, itemAllowed, type NavItem } from './nav.ts';
import type { ScreenId } from './types';

// Sidebar gọn: ~10 mục thay cho 30+ màn. Mỗi mục là 1 NHÓM tính năng liên quan; các màn trong nhóm hiện thành tab
// ở đầu trang. URL, quyền từng màn (NAV) giữ nguyên — đây chỉ là lớp gom hiển thị.

export interface SectionTabDef {
  label: string;
  /** Màn thuộc tab; tab mở màn đầu tiên admin được xem. Tab "Báo cáo" gom G1–G8 (đã có tab con riêng). */
  screens: ScreenId[];
}

export interface SectionDef {
  id: string;
  name: string;
  tabs: SectionTabDef[];
  /** Không hiện hàng tab ở đầu trang (các màn vẫn là mục con trên sidebar). */
  hideTabs?: boolean;
}

export const SECTION_GROUPS: { label: string; sections: SectionDef[] }[] = [
  {
    label: 'Vận hành',
    sections: [
      {
        id: 'home',
        name: 'Tổng quan',
        hideTabs: true,
        tabs: [
          { label: 'Tổng quan', screens: ['A2'] },
          { label: 'Bản đồ mật độ', screens: ['A8'] },
        ],
      },
      {
        id: 'moderation',
        name: 'Kiểm duyệt report',
        tabs: [
          { label: 'Bài đăng', screens: ['B1'] },
          { label: 'Bình luận', screens: ['B2'] },
          { label: 'Tin nhắn', screens: ['B6'] },
        ],
      },
      {
        id: 'users',
        name: 'Người dùng',
        tabs: [
          { label: 'Tra cứu', screens: ['C7'] },
          { label: 'Danh sách', screens: ['C1'] },
          { label: 'Tín hiệu gian lận', screens: ['C4'] },
          { label: 'Khoá & hạn chế', screens: ['C5'] },
        ],
      },
      {
        id: 'content',
        name: 'Nội dung',
        tabs: [
          { label: 'Bài đăng', screens: ['J1'] },
          { label: 'Đăng bài khởi động', screens: ['E1'] },
        ],
      },
      {
        id: 'collaborators',
        name: 'Cộng tác viên',
        tabs: [{ label: 'Cộng tác viên', screens: ['E4'] }],
      },
      {
        id: 'community',
        name: 'Cộng đồng & truyền thông',
        tabs: [
          { label: 'Khu vực thí điểm', screens: ['E2'] },
          { label: 'Thông báo hàng loạt', screens: ['A6'] },
          { label: 'Liên hệ từ web', screens: ['H1'] },
        ],
      },
    ],
  },
  {
    label: 'Phân tích & tài chính',
    sections: [
      {
        id: 'analytics',
        name: 'Thống kê',
        tabs: [
          { label: 'Báo cáo', screens: ['G1', 'G2', 'G3', 'G4', 'G5', 'G7', 'G8'] },
          { label: 'Hoạt động người dùng', screens: ['G9'] },
          { label: 'Chỉ số sản phẩm', screens: ['G10'] },
          { label: 'Chỉ số tăng trưởng', screens: ['G11'] },
        ],
      },
      {
        id: 'payments',
        name: 'Thanh toán',
        tabs: [
          { label: 'Rút tiền & ngân hàng', screens: ['I1'] },
          { label: 'Bảng xếp hạng thưởng', screens: ['I2'] },
        ],
      },
    ],
  },
  {
    label: 'Hệ thống',
    sections: [
      {
        id: 'legal',
        name: 'Pháp lý & dữ liệu',
        tabs: [
          { label: 'Điều khoản & chính sách', screens: ['F1'] },
          { label: 'Yêu cầu xoá dữ liệu', screens: ['F2'] },
          { label: 'Log truy cập dữ liệu', screens: ['F3'] },
        ],
      },
      {
        id: 'admin',
        name: 'Quản trị admin',
        tabs: [
          { label: 'Tài khoản & phân quyền', screens: ['A3'] },
          { label: 'Nhật ký thao tác', screens: ['A4'] },
          { label: 'Cấu hình hệ thống', screens: ['A5'] },
          { label: 'Bảo mật của tôi', screens: ['A7'] },
        ],
      },
    ],
  },
];

export interface SectionTab {
  label: string;
  href: string;
  screens: ScreenId[];
}

export interface Section {
  id: string;
  name: string;
  href: string;
  tabs: SectionTab[];
  hideTabs: boolean;
  /** Mọi màn admin được xem trong nhóm — dùng cộng số việc chờ và xác định mục đang mở. */
  screens: ScreenId[];
}

type Access = Parameters<typeof itemAllowed>[1];

const ITEMS = new Map<ScreenId, NavItem>(
  NAV.flatMap((group) => group.items).map((item) => [item.id, item]),
);

/** Nhóm/tab theo quyền: tab không còn màn nào được xem thì bỏ, nhóm không còn tab thì bỏ. */
export function visibleSections(access: Access): { label: string; sections: Section[] }[] {
  return SECTION_GROUPS.map((group) => ({
    label: group.label,
    sections: group.sections.flatMap((def) => {
      const tabs = def.tabs.flatMap((tab) => {
        const screens = tab.screens.filter((id) => {
          const item = ITEMS.get(id);
          return item ? itemAllowed(item, access) : false;
        });
        const first = screens[0] && ITEMS.get(screens[0]);
        return first ? [{ label: tab.label, href: first.href, screens }] : [];
      });
      if (tabs.length === 0) return [];
      return [
        {
          id: def.id,
          name: def.name,
          href: tabs[0]!.href,
          tabs,
          hideTabs: def.hideTabs ?? false,
          screens: tabs.flatMap((t) => t.screens),
        },
      ];
    }),
  })).filter((group) => group.sections.length > 0);
}

export function sectionOf(
  groups: { sections: Section[] }[],
  screen: ScreenId | undefined,
): Section | undefined {
  if (!screen) return undefined;
  return groups.flatMap((g) => g.sections).find((s) => s.screens.includes(screen));
}

/** Hàng tab đầu trang chỉ hiện khi nhóm có từ 2 tab trở lên và không tắt tab. */
export function showsSectionTabs(section: Section | undefined): section is Section {
  return !!section && !section.hideTabs && section.tabs.length > 1;
}
