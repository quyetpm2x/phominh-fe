// Lọc + sắp xếp bảng so sánh khu vực thí điểm (E2) ngay trên danh sách đã tải (backend trả cả bảng, mới tạo trước).
// Hàm thuần — test chạy thẳng bằng node --test (pilot-area-filter.test.mjs).
import { foldText } from './select-nav.ts';

export type AreaStatusFilter = 'all' | 'active' | 'inactive';
export type AreaSort = 'newest' | 'users' | 'posts' | 'name';

export interface AreaFilter {
  status: AreaStatusFilter;
  search: string;
  sort: AreaSort;
}

export const DEFAULT_AREA_FILTER: AreaFilter = { status: 'all', search: '', sort: 'newest' };

export const AREA_SORT_OPTIONS: { value: AreaSort; label: string }[] = [
  { value: 'newest', label: 'Mới mở trước' },
  { value: 'users', label: 'Nhiều người dùng nhất' },
  { value: 'posts', label: 'Nhiều bài 30 ngày nhất' },
  { value: 'name', label: 'Tên A → Z' },
];

interface FilterableArea {
  name: string;
  isActive: boolean;
  createdAt: string;
  userCount: number;
  postCount: number;
}

/** Tab trạng thái kèm số khu mỗi tab. */
export function areaStatusTabs(areas: readonly FilterableArea[]) {
  const active = areas.filter((area) => area.isActive).length;
  return [
    { value: 'all' as const, label: 'Tất cả', count: areas.length },
    { value: 'active' as const, label: 'Đang mở', count: active },
    { value: 'inactive' as const, label: 'Đã tắt', count: areas.length - active },
  ];
}

/** Đang thu hẹp bằng ô tìm (tab trạng thái và thứ tự sắp xếp không tính). */
export const isAreaSearchActive = (filter: AreaFilter) => filter.search.trim() !== '';

const COMPARE: Record<AreaSort, (a: FilterableArea, b: FilterableArea) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  users: (a, b) => b.userCount - a.userCount,
  posts: (a, b) => b.postCount - a.postCount,
  name: (a, b) => a.name.localeCompare(b.name, 'vi'),
};

/** Khu khớp tab + tên (không phân biệt dấu / hoa thường), xếp theo `sort`. */
export function filterPilotAreas<A extends FilterableArea>(
  areas: readonly A[],
  filter: AreaFilter,
): A[] {
  const text = foldText(filter.search.trim());
  return areas
    .filter((area) => {
      if (filter.status === 'active' && !area.isActive) return false;
      if (filter.status === 'inactive' && area.isActive) return false;
      return !text || foldText(area.name).includes(text);
    })
    .sort(COMPARE[filter.sort]);
}
