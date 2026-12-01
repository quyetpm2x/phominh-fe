'use client';

import { AdminSelect } from '@/components/admin-select';
import { ClearFiltersButton } from '@/components/clear-filters-button';
import { ToolbarCard, UnderlineTabs } from '@/components/list-toolbar';
import { SearchInput } from '@/components/search-input';
import type { LeaderboardFilter, RewardFilter } from '@/lib/leaderboard-format';

export type BoardMode = 'live' | 'final';

const REWARD_OPTIONS: { value: RewardFilter; label: string }[] = [
  { value: 'all', label: 'Mọi người' },
  { value: 'rewarded', label: 'Có thưởng' },
  { value: 'none', label: 'Không có thưởng' },
];

/** Tab kỳ: bảng sống + các tháng đã chốt (kèm số tháng; undefined khi chưa tải xong thì không hiện số). */
function modeTabs(liveLabel: string, monthCount: number | undefined) {
  return [
    { value: 'live' as const, label: liveLabel },
    { value: 'final' as const, label: 'Các tháng đã chốt', count: monthCount },
  ];
}

// Đầu bảng I2, cùng khuôn với "Yêu cầu rút tiền": hàng trên là tab kỳ (đang chạy / đã chốt), hàng dưới chọn tháng đã chốt +
// tìm tên + lọc thưởng. Bảng chỉ có Top N nên lọc ngay trên dữ liệu đã tải.
export function LeaderboardToolbar(props: {
  mode: BoardMode;
  liveLabel: string;
  onMode: (mode: BoardMode) => void;
  /** Lựa chọn tháng đã chốt (mới nhất trước); rỗng = chưa chốt tháng nào. */
  months: { value: string; label: string }[];
  /** Danh sách tháng đã chốt đang tải lần đầu: chưa hiện số cạnh tab, ô chọn tháng là khung xương. */
  monthsLoading: boolean;
  month: string | null;
  onMonth: (month: string) => void;
  filter: LeaderboardFilter;
  onFilter: (patch: Partial<LeaderboardFilter>) => void;
}) {
  const { filter, onFilter } = props;
  return (
    <ToolbarCard
      flush
      className="border-b-0"
      tabs={
        <UnderlineTabs
          label="Kỳ xếp hạng"
          tabs={modeTabs(props.liveLabel, props.monthsLoading ? undefined : props.months.length)}
          value={props.mode}
          onChange={props.onMode}
        />
      }
      aside="Cùng số liệu với màn Xếp hạng trong app"
    >
      {props.mode === 'final' && (props.monthsLoading || props.months.length > 0) ? (
        <AdminSelect
          size="sm"
          loading={props.monthsLoading}
          ariaLabel="Tháng đã chốt"
          className="w-44"
          value={props.month ?? ''}
          onChange={props.onMonth}
          options={props.months}
        />
      ) : null}
      <SearchInput
        value={filter.search}
        onSearch={(search) => onFilter({ search })}
        debounce={300}
        label="Tìm người trong bảng xếp hạng"
        placeholder="Tìm theo tên (không cần gõ dấu)…"
      />
      <AdminSelect
        size="sm"
        ariaLabel="Lọc theo thưởng"
        className="w-44"
        value={filter.reward}
        onChange={(reward) => onFilter({ reward: reward as RewardFilter })}
        options={REWARD_OPTIONS}
      />
      {filter.search !== '' || filter.reward !== 'all' ? (
        <ClearFiltersButton onClear={() => onFilter({ search: '', reward: 'all' })} />
      ) : null}
    </ToolbarCard>
  );
}
