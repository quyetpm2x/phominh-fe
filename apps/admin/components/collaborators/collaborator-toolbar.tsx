'use client';

import { PeriodPicker } from './period-picker';

import { SkeletonBlock } from '@/components/admin-loading';
import { AdminSelect } from '@/components/admin-select';
import { ClearFiltersButton } from '@/components/clear-filters-button';
import { MatchCount, ToolbarCard, UnderlineTabs } from '@/components/list-toolbar';
import { SearchInput } from '@/components/search-input';
import {
  goalTabs,
  isCollaboratorFilterNarrowed,
  LOGIN_OPTIONS,
  type CollaboratorFilter,
  type LoginFilter,
} from '@/lib/collaborator-filter';
import type { RangeMode } from '@/lib/vn-date-range';

// Đầu bảng KPI, cùng khuôn với "Yêu cầu rút tiền": hàng trên là tab tiến độ mục tiêu trong kỳ + số người khớp; hàng
// dưới tìm tên / SĐT, lọc tài khoản admin và chọn kỳ (Ngày / Tháng). Lọc ngay trên danh sách đã tải của kỳ đang xem.
export function CollaboratorToolbar({
  filter,
  onFilter,
  tabs,
  loading,
  matched,
  period,
}: {
  filter: CollaboratorFilter;
  onFilter: (patch: Partial<CollaboratorFilter>) => void;
  /** null = chưa tải / chưa có CTV nào — chỉ hiện ô chọn kỳ. */
  tabs: ReturnType<typeof goalTabs> | null;
  /** Đang tải danh sách kỳ đang xem (không tính lúc lỗi) → khung xương thay cho tab, số người khớp, ô tìm, ô chọn. */
  loading: boolean;
  matched: number;
  period: { mode: RangeMode; value: string; onChange: (mode: RangeMode, value: string) => void };
}) {
  return (
    <ToolbarCard
      flush
      tabs={
        loading ? (
          <TabsSkeleton />
        ) : tabs ? (
          <UnderlineTabs
            label="Tiến độ mục tiêu KPI"
            tabs={tabs}
            value={filter.goal}
            onChange={(goal) => onFilter({ goal })}
          />
        ) : undefined
      }
      aside={
        loading ? (
          <SkeletonBlock label="" className="h-4 w-28" />
        ) : tabs ? (
          <MatchCount count={matched} unit="cộng tác viên" />
        ) : undefined
      }
    >
      {loading ? (
        <>
          <SkeletonBlock label="" className="h-9 min-w-56 max-w-md flex-1" />
          <SkeletonBlock label="" className="h-[1.875rem] w-56" />
        </>
      ) : tabs ? (
        <Filters filter={filter} onFilter={onFilter} />
      ) : null}
      <div className="ml-auto">
        <PeriodPicker {...period} />
      </div>
    </ToolbarCard>
  );
}

function Filters({
  filter,
  onFilter,
}: {
  filter: CollaboratorFilter;
  onFilter: (patch: Partial<CollaboratorFilter>) => void;
}) {
  return (
    <>
      <SearchInput
        value={filter.search}
        onSearch={(search) => onFilter({ search })}
        debounce={0}
        label="Tìm cộng tác viên"
        placeholder="Tên (không cần gõ dấu) hoặc số điện thoại…"
        className="max-w-md"
      />
      <AdminSelect
        size="sm"
        ariaLabel="Lọc theo tài khoản đăng nhập admin"
        className="w-56"
        value={filter.login}
        onChange={(login) => onFilter({ login: login as LoginFilter })}
        options={LOGIN_OPTIONS}
      />
      {isCollaboratorFilterNarrowed(filter) ? (
        <ClearFiltersButton onClear={() => onFilter({ search: '', login: 'all' })} />
      ) : null}
    </>
  );
}

/** 4 tab tiến độ (Tất cả / Chưa đạt / Đã đạt / Chưa đặt) lúc đang tải; cả thanh chỉ đọc 1 lần "đang tải". */
function TabsSkeleton() {
  return (
    <div role="status" aria-label="Đang tải danh sách cộng tác viên" className="flex gap-1">
      {['w-16', 'w-32', 'w-28', 'w-32'].map((width, index) => (
        <span key={index} className="flex border-b-2 border-transparent px-3 py-2.5">
          <SkeletonBlock label="" className={`h-5 ${width}`} />
        </span>
      ))}
    </div>
  );
}
