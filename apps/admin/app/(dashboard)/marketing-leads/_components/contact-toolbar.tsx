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

// Đầu hộp thư H1, cùng khuôn với "Yêu cầu rút tiền": hàng trên là tab tình trạng xử lý (có số đếm) + số liên hệ khớp, hàng
// dưới tìm theo tên, kênh liên hệ, nội dung (không cần gõ dấu). Lọc + tìm chạy ở server nên tổng và phân trang luôn đúng.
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
  /** Số liên hệ khớp bộ lọc; null khi đang tải. */
  total: number | null;
  /** Đang tải (không tính lúc lỗi) → khung xương thay cho số liên hệ khớp. */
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
