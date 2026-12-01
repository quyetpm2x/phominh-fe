'use client';

import { AdminSelect } from '@/components/admin-select';
import { ClearFiltersButton } from '@/components/clear-filters-button';
import { MatchCount, ToolbarCard, UnderlineTabs } from '@/components/list-toolbar';
import { SearchInput } from '@/components/search-input';
import {
  EMPTY_FRAUD_FILTER,
  fraudTypeOptions,
  isFraudFilterNarrowed,
  withFraudGroup,
  type FraudSeverityFilter,
  type FraudSignalFilter,
} from '@/lib/fraud-signal-filter';
import {
  FRAUD_GROUP_LABEL,
  type FraudGroupFilter,
  type FraudSignalType,
} from '@/lib/fraud-signal-rules';

const GROUPS: FraudGroupFilter[] = ['all', 'money', 'account', 'engagement'];

const SEVERITY_OPTIONS: { value: FraudSeverityFilter; label: string }[] = [
  { value: 'all', label: 'Mọi mức độ' },
  { value: 'bad', label: 'Nghiêm trọng' },
  { value: 'warn', label: 'Cần để ý' },
];

// Đầu danh sách C4, cùng khuôn với "Yêu cầu rút tiền": hàng trên là tab nhóm tín hiệu (kèm số) + tổng số khớp; hàng dưới
// tìm theo tên / SĐT người liên quan, lọc loại tín hiệu và mức độ. API trả cả danh sách nên lọc ngay trên dữ liệu đã tải.
export function SignalsToolbar(props: {
  filter: FraudSignalFilter;
  onChange: (filter: FraudSignalFilter) => void;
  counts: Record<FraudGroupFilter, number>;
  matched: number;
}) {
  const { filter, onChange } = props;
  return (
    <ToolbarCard
      tabs={
        <UnderlineTabs
          label="Nhóm tín hiệu"
          tabs={GROUPS.map((value) => ({
            value,
            label: value === 'all' ? 'Tất cả' : FRAUD_GROUP_LABEL[value],
            count: props.counts[value],
          }))}
          value={filter.group}
          onChange={(group) => onChange(withFraudGroup(filter, group))}
        />
      }
      aside={<MatchCount count={props.matched} unit="tín hiệu" />}
    >
      <SearchInput
        value={filter.search}
        onSearch={(search) => onChange({ ...filter, search })}
        debounce={0}
        label="Tìm tín hiệu theo tài khoản liên quan"
        placeholder="Tên hoặc SĐT người liên quan (không cần gõ dấu)…"
      />
      <AdminSelect
        size="sm"
        ariaLabel="Loại tín hiệu"
        className="w-60"
        value={filter.type}
        onChange={(type) => onChange({ ...filter, type: type as FraudSignalType | '' })}
        options={fraudTypeOptions(filter.group)}
      />
      <AdminSelect
        size="sm"
        ariaLabel="Mức độ"
        className="w-40"
        value={filter.severity}
        onChange={(severity) => onChange({ ...filter, severity: severity as FraudSeverityFilter })}
        options={SEVERITY_OPTIONS}
      />
      {isFraudFilterNarrowed(filter) ? (
        <ClearFiltersButton
          onClear={() => onChange({ ...EMPTY_FRAUD_FILTER, group: filter.group })}
        />
      ) : null}
    </ToolbarCard>
  );
}
