// Lọc bảng KPI cộng tác viên (E4) ngay trên danh sách đã tải theo kỳ đang xem: tab tiến độ mục tiêu + tìm tên / SĐT +
// lọc tài khoản đăng nhập admin. Hàm thuần — test chạy thẳng bằng node --test (collaborator-filter.test.mjs).
import { foldText } from './select-nav.ts';

export type GoalFilter = 'all' | 'met' | 'behind' | 'none';
export type LoginFilter = 'all' | 'has' | 'none';

export interface CollaboratorFilter {
  goal: GoalFilter;
  search: string;
  login: LoginFilter;
}

export const DEFAULT_COLLABORATOR_FILTER: CollaboratorFilter = {
  goal: 'all',
  search: '',
  login: 'all',
};

export const LOGIN_OPTIONS: { value: LoginFilter; label: string }[] = [
  { value: 'all', label: 'Mọi tài khoản' },
  { value: 'has', label: 'Có đăng nhập admin' },
  { value: 'none', label: 'Chưa có đăng nhập admin' },
];

interface FilterableCollaborator {
  name: string;
  phoneNumber: string;
  postsCount: number;
  votesCount: number;
  commentsCount: number;
  postsTarget: number;
  votesTarget: number;
  commentsTarget: number;
  adminAccount: unknown;
}

/** Tiến độ kỳ đang xem: chưa đặt mục tiêu nào / đạt mọi mục tiêu đã đặt / còn mục tiêu chưa đạt. */
export function goalStatus(item: FilterableCollaborator): Exclude<GoalFilter, 'all'> {
  const pairs = (
    [
      [item.postsCount, item.postsTarget],
      [item.votesCount, item.votesTarget],
      [item.commentsCount, item.commentsTarget],
    ] as const
  ).filter(([, target]) => target > 0);
  if (pairs.length === 0) return 'none';
  return pairs.every(([count, target]) => count >= target) ? 'met' : 'behind';
}

/** Tab tiến độ kèm số người mỗi tab. */
export function goalTabs(items: readonly FilterableCollaborator[]) {
  const count = (goal: GoalFilter) => items.filter((item) => goalStatus(item) === goal).length;
  return [
    { value: 'all' as const, label: 'Tất cả', count: items.length },
    { value: 'behind' as const, label: 'Chưa đạt mục tiêu', count: count('behind') },
    { value: 'met' as const, label: 'Đã đạt mục tiêu', count: count('met') },
    { value: 'none' as const, label: 'Chưa đặt mục tiêu', count: count('none') },
  ];
}

/** Đang thu hẹp bằng ô tìm / ô chọn (tab tiến độ không tính). */
export const isCollaboratorFilterNarrowed = (filter: CollaboratorFilter) =>
  filter.search.trim() !== '' || filter.login !== 'all';

/** Chỉ giữ chữ số; đầu "0" đổi thành "84" để "0912…" khớp "+84912…". */
function phoneDigits(text: string): string {
  const digits = text.replace(/\D/g, '');
  return digits.startsWith('0') ? `84${digits.slice(1)}` : digits;
}

/** Ô tìm gõ toàn số (cho phép khoảng trắng, +, -, ngoặc): so cả dạng gõ đúng lẫn dạng 0… → 84…. */
function matchesPhone(phoneNumber: string, text: string): boolean {
  if (!/^[\d\s+().-]+$/.test(text)) return false;
  const raw = text.replace(/\D/g, '');
  if (!raw) return false;
  const phone = phoneDigits(phoneNumber);
  return phone.includes(raw) || phone.includes(phoneDigits(raw));
}

function matchesSearch(item: FilterableCollaborator, search: string): boolean {
  const text = search.trim();
  if (!text) return true;
  return foldText(item.name).includes(foldText(text)) || matchesPhone(item.phoneNumber, text);
}

/** CTV khớp tab tiến độ + tên (không dấu) hoặc SĐT + tài khoản admin. */
export function filterCollaborators<C extends FilterableCollaborator>(
  items: readonly C[],
  filter: CollaboratorFilter,
): C[] {
  return items.filter((item) => {
    if (filter.goal !== 'all' && goalStatus(item) !== filter.goal) return false;
    if (filter.login === 'has' && !item.adminAccount) return false;
    if (filter.login === 'none' && item.adminAccount) return false;
    return matchesSearch(item, filter.search);
  });
}
