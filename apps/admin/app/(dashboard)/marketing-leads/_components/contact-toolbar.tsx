import { SkeletonBlock } from '@/components/admin-loading';
import { ClearFiltersButton } from '@/components/clear-filters-button';
import { MatchCount, ToolbarCard, UnderlineTabs } from '@/components/list-toolbar';
import { SearchInput } from '@/components/search-input';
import type { ContactCounts, ContactStatus } from '@/lib/contact-leads';

const STATUS_TABS: { value: ContactStatus; label: string }[] = [
  { value: 'pending', label: 'Chưa xử lý' },
  { value: 'handled', label: 'Đã xử lý' },
  { value: 'all', label: 'Tất cả' },
];

export function ContactToolbar({
  status,
  onStatus,
  counts,
  query,
  onQuery,
  total,
  loading,
}: {
  status: ContactStatus;
  onStatus: (status: ContactStatus) => void;
  counts: ContactCounts | null;
  query: string;
  onQuery: (query: string) => void;
  total: number | null;
  loading: boolean;
}) {
  return (
    <ToolbarCard
      className="mb-0"
      tabs={
        <UnderlineTabs
          label="Lọc theo tình trạng xử lý"
          tabs={STATUS_TABS.map((tab) => ({
            ...tab,
            count: counts ? counts[tab.value] : loading ? null : undefined,
          }))}
          value={status}
          onChange={onStatus}
        />
      }
      aside={
        loading ? (
          <SkeletonBlock label="Đang tải số liên hệ" className="h-4 w-20" />
        ) : total !== null ? (
          <MatchCount count={total} unit="liên hệ" />
        ) : null
      }
    >
      <SearchInput
        value={query}
        onSearch={onQuery}
        label="Tìm liên hệ"
        placeholder="Tìm tên, SĐT, email, nội dung…"
      />
      {query ? <ClearFiltersButton onClear={() => onQuery('')} /> : null}
    </ToolbarCard>
  );
}
