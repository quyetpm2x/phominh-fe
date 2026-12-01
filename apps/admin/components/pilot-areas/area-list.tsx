'use client';

import * as React from 'react';

import { AreaTable, type AreaTableProps } from './area-table';

import { AdminSelect } from '@/components/admin-select';
import { ClearFiltersButton } from '@/components/clear-filters-button';
import { MatchCount, ToolbarCard, UnderlineTabs } from '@/components/list-toolbar';
import { SearchInput } from '@/components/search-input';
import {
  AREA_SORT_OPTIONS,
  areaStatusTabs,
  DEFAULT_AREA_FILTER,
  filterPilotAreas,
  isAreaSearchActive,
  type AreaFilter,
  type AreaSort,
} from '@/lib/pilot-area-filter';

// Bảng so sánh E2 kèm thanh lọc (nằm dưới bản đồ, sát trên bảng): tab Đang mở / Đã tắt, tìm tên khu (không cần gõ
// dấu), sắp xếp. Lọc ngay trên danh sách đã tải; bản đồ phía trên vẫn hiện mọi khu.
export function AreaList(props: AreaTableProps) {
  const [filter, setFilter] = React.useState<AreaFilter>(DEFAULT_AREA_FILTER);
  const update = (patch: Partial<AreaFilter>) => setFilter((current) => ({ ...current, ...patch }));
  const visible = filterPilotAreas(props.areas, filter);

  return (
    <>
      <AreaToolbar
        filter={filter}
        tabs={areaStatusTabs(props.areas)}
        matched={visible.length}
        onFilter={update}
      />
      {visible.length > 0 ? (
        <AreaTable {...props} areas={visible} />
      ) : (
        <p className="px-5 py-10 text-center text-sm text-stone-600">
          {isAreaSearchActive(filter)
            ? `Không có khu nào tên khớp “${filter.search.trim()}”.`
            : filter.status === 'active'
              ? 'Chưa có khu nào đang mở.'
              : 'Không có khu nào đã tắt.'}
        </p>
      )}
    </>
  );
}

function AreaToolbar({
  filter,
  tabs,
  matched,
  onFilter,
}: {
  filter: AreaFilter;
  tabs: ReturnType<typeof areaStatusTabs>;
  matched: number;
  onFilter: (patch: Partial<AreaFilter>) => void;
}) {
  return (
    <ToolbarCard
      flush
      className="pt-1"
      tabs={
        <UnderlineTabs
          label="Trạng thái khu vực"
          tabs={tabs}
          value={filter.status}
          onChange={(status) => onFilter({ status })}
        />
      }
      aside={<MatchCount count={matched} unit="khu" />}
    >
      <SearchInput
        value={filter.search}
        onSearch={(search) => onFilter({ search })}
        debounce={0}
        label="Tìm khu vực thí điểm"
        placeholder="Tìm theo tên khu (không cần gõ dấu)…"
      />
      <AdminSelect
        size="sm"
        ariaLabel="Sắp xếp khu vực"
        className="w-52"
        value={filter.sort}
        onChange={(sort) => onFilter({ sort: sort as AreaSort })}
        options={AREA_SORT_OPTIONS}
      />
      {isAreaSearchActive(filter) ? (
        <ClearFiltersButton onClear={() => onFilter({ search: '' })} />
      ) : null}
    </ToolbarCard>
  );
}
