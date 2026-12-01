// Nút "Xoá bộ lọc" trên thanh lọc danh sách — chỉ hiện khi đang thu hẹp kết quả (tìm / lọc phụ).
export function ClearFiltersButton({ onClear }: { onClear: () => void }) {
  return (
    <button
      type="button"
      onClick={onClear}
      className="rounded-md px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900"
    >
      Xoá bộ lọc
    </button>
  );
}
