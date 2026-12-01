import { AdminSelect } from '@/components/admin-select';
import { useAdminResource } from '@/hooks/useAdminResource';

export interface AdminTopic {
  id: string;
  label: string;
}
export function TopicSelect({
  value,
  onChange,
  compact = false,
}: {
  value: string;
  onChange: (id: string) => void;
  /** Ô nhỏ không nhãn (đặt trong dòng tên tác giả của khung soạn bài E1). */
  compact?: boolean;
}) {
  const { data, error } = useAdminResource<AdminTopic[]>('/api/admin/post-topics');
  return (
    <div>
      <AdminSelect
        label={compact ? undefined : 'Chủ đề'}
        ariaLabel="Chủ đề"
        size={compact ? 'sm' : 'md'}
        value={value}
        onChange={onChange}
        disabled={!data}
        loading={!data && !error}
        placeholder={error ? 'Không tải được chủ đề' : 'Chọn chủ đề…'}
        options={(data ?? []).map((topic) => ({ value: topic.id, label: topic.label }))}
      />
      {error && (
        <span role="alert" className="text-admin-red-text mt-1 block text-xs">
          {error}
        </span>
      )}
    </div>
  );
}
