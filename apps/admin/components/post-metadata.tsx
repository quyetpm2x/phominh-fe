import { formatDateTime } from '@/lib/format-time';

export interface PostMetadataFields {
  displayMode: string;
  isLibraryPhoto: boolean;
  createdAt: string;
  expiresAt?: string | null;
}

const CHIP = 'rounded-md bg-stone-100 px-2 py-1 text-stone-700';

// Thông tin chỉ admin cần (người dùng không thấy trên bài): giờ đăng chính xác, kiểu hiển thị tên, ảnh thư viện, giờ tự ẩn.
export function PostMetadata({ post }: { post: PostMetadataFields }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className={CHIP}>Đăng lúc {formatDateTime(post.createdAt)}</span>
      <span className={CHIP}>{post.displayMode === 'nickname' ? 'Đăng ẩn danh' : 'Tên thật'}</span>
      {post.isLibraryPhoto && <span className={CHIP}>Ảnh thư viện</span>}
      {post.expiresAt && <span className={CHIP}>Tự ẩn: {formatDateTime(post.expiresAt)}</span>}
    </div>
  );
}
