'use client';

import { SkeletonBlock } from '@/components/admin-loading';
import { AdminSelect, type AdminSelectOption } from '@/components/admin-select';
import { ClearFiltersButton } from '@/components/clear-filters-button';
import { ToolbarCard, UnderlineTabs } from '@/components/list-toolbar';
import { SearchInput } from '@/components/search-input';
import {
  EMPTY_SEED_SUBFILTER,
  isSeedFilterNarrowed,
  seedTotalLabel,
  type SeedFilterOptions,
  type SeedPostPage,
  type SeedPostFilter,
  type SeedStatusFilter,
} from '@/lib/seed-post-filter';

type SelectKey = 'place' | 'topic' | 'type' | 'author';

const SELECTS: { key: SelectKey; label: string; width: string }[] = [
  { key: 'place', label: 'Lọc theo vị trí', width: 'w-48' },
  { key: 'topic', label: 'Lọc theo chủ đề', width: 'w-48' },
  { key: 'type', label: 'Lọc theo loại bài', width: 'w-40' },
  { key: 'author', label: 'Lọc theo người đăng', width: 'w-48' },
];

// Đầu lưới bài khởi động, cùng khuôn với "Yêu cầu rút tiền": hàng trên là tab trạng thái + số bài khớp; hàng dưới tìm
// nội dung / người đăng / vị trí (chờ ngừng gõ 300ms rồi hỏi server) và chọn vị trí, chủ đề, loại bài, người đăng. Số
// bài mỗi tab / lựa chọn do server đếm trên toàn bộ bài khởi động.
export function SeedPostToolbar({
  filter,
  tabs,
  options,
  page,
  loading,
  onFilter,
}: {
  filter: SeedPostFilter;
  tabs: { value: SeedStatusFilter; label: string; count?: number }[];
  options: SeedFilterOptions;
  /** Trang đầu của bộ lọc đang xem (có tổng); null khi đang tải. */
  page: SeedPostPage<unknown> | null;
  /** Chưa có trang của bộ lọc đang xem (không tính lúc lỗi) → khung xương thay cho số bài. */
  loading: boolean;
  onFilter: (patch: Partial<SeedPostFilter>) => void;
}) {
  const total = seedTotalLabel(page);
  return (
    <ToolbarCard
      flush
      tabs={
        <UnderlineTabs
          label="Trạng thái bài khởi động"
          tabs={tabs}
          value={filter.status}
          onChange={(status) => onFilter({ status })}
        />
      }
      aside={
        loading ? (
          <SkeletonBlock label="Đang tải số bài" className="h-4 w-16" />
        ) : total ? (
          <span className="tabular-nums">{total}</span>
        ) : null
      }
    >
      <SearchInput
        value={filter.search}
        onSearch={(search) => onFilter({ search })}
        debounce={300}
        label="Tìm bài khởi động"
        placeholder="Nội dung, người đăng hoặc vị trí (không cần gõ dấu)…"
      />
      {SELECTS.map(({ key, label, width }) => (
        <FilterSelect
          key={key}
          label={label}
          width={width}
          value={filter[key]}
          options={options[key]}
          onChange={(value) => onFilter({ [key]: value })}
        />
      ))}
      {isSeedFilterNarrowed(filter) ? (
        <ClearFiltersButton onClear={() => onFilter(EMPTY_SEED_SUBFILTER)} />
      ) : null}
    </ToolbarCard>
  );
}

/** Ô chọn chỉ hiện khi có ít nhất 2 giá trị để chọn (không thì lọc vô nghĩa) hoặc đang chọn 1 giá trị. */
function FilterSelect(props: {
  label: string;
  width: string;
  value: string;
  options: AdminSelectOption[];
  onChange: (value: string) => void;
}) {
  if (props.options.length <= 2 && props.value === 'all') return null;
  return (
    <AdminSelect
      size="sm"
      ariaLabel={props.label}
      className={props.width}
      value={props.value}
      onChange={props.onChange}
      options={props.options}
    />
  );
}
