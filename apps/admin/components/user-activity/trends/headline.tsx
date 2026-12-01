import { SkeletonBlock } from '@/components/admin-loading';

/** Con số chốt ở góc phải khung biểu đồ — đọc nhanh không cần rê từng cột. `loading`: chưa có số → khung xương. */
export function Headline({
  value,
  caption,
  loading = false,
}: {
  value: string;
  caption: string;
  loading?: boolean;
}) {
  return (
    <div className="text-right">
      <div className="text-xl font-semibold tabular-nums tracking-tight text-stone-900">
        {loading ? <SkeletonBlock className="h-6 w-14 align-middle" /> : value}
      </div>
      <div className="text-xs text-stone-600">{caption}</div>
    </div>
  );
}
