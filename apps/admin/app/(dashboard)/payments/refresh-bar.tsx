import { LoadingButton, SkeletonBlock } from '@/components/admin-loading';
import { fetchedAtLabel } from '@/lib/payout-list';

// Dòng trạng thái cổng chi hộ + mốc cập nhật + nút Tải lại. Trang không tự tải lại: dữ liệu lấy từ cache, chỉ gọi API khi
// bấm nút này (hoặc khi chưa từng tải).
export function RefreshBar({
  message,
  fetchedAt,
  loading,
  refreshing,
  onReload,
}: {
  /** Trạng thái cổng chi hộ; null = đang kiểm tra lần đầu. */
  message: string | null;
  fetchedAt: number | null;
  /** Chưa phần nào tải xong lần đầu → khung xương chỗ "cập nhật lúc". */
  loading: boolean;
  refreshing: boolean;
  onReload: () => void;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm shadow-sm">
      {message === null ? (
        <div className="min-w-0 flex-1">
          <SkeletonBlock
            label="Đang kiểm tra trạng thái chi hộ"
            className="block h-5 w-80 max-w-full"
          />
        </div>
      ) : (
        <p role="status" className="min-w-0 flex-1 text-stone-700">
          {message}
        </p>
      )}
      {fetchedAt ? (
        <span className="text-xs text-stone-500">{fetchedAtLabel(fetchedAt)}</span>
      ) : loading ? (
        <SkeletonBlock label="" className="h-4 w-36" />
      ) : null}
      <LoadingButton
        type="button"
        loading={refreshing}
        disabled={refreshing}
        onClick={onReload}
        className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-60"
      >
        Tải lại
      </LoadingButton>
    </div>
  );
}
