'use client';

import * as React from 'react';

import { IdGroup } from '@/components/id-chip';
import { Pill } from '@/components/pill';
import { PostDetailModal } from '@/components/post-detail-modal';
import { ReportPostPreview } from '@/components/report-post-preview';
import { UserAvatar } from '@/components/users/user-list-row';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import type { ReportPost } from '@/hooks/useReportQueue';
import { formatVnPhone } from '@/lib/user-list-format';

export interface RevealResult {
  wasAnonymous: boolean;
  id: string;
  realName: string | null;
  nickname: string | null;
  phoneNumber: string;
  /** Bài đầy đủ (dạng thẻ bài B1); tra bình luận thì là bài chứa nó. */
  post: ReportPost | null;
  content: {
    type: 'post' | 'comment';
    id: string;
    postId: string;
    excerpt: string;
    createdAt: string;
  };
}

// Kết quả tra cứu: trên là NỘI DUNG (để chắc đúng bài / bình luận), dưới là NGƯỜI VIẾT thật kèm mã, SĐT và lối tắt sang
// hồ sơ / bài đầy đủ.
export function RevealResultCard({ result }: { result: RevealResult }) {
  const openUser = useAdminUserModal();
  const [openPost, setOpenPost] = React.useState(false);
  const { content } = result;
  const isComment = content.type === 'comment';
  const name = result.realName ?? result.nickname ?? 'Chưa đặt tên';
  return (
    <section
      aria-label="Kết quả tra cứu"
      className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
    >
      <ContentBlock result={result} onOpenPost={() => setOpenPost(true)} />
      <div className="flex flex-wrap items-center gap-4 p-5">
        <UserAvatar id={result.id} name={name} className="size-12 text-lg" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-stone-600">Người viết thật</p>
          <p className="mt-0.5 truncate text-lg font-semibold text-stone-900">{name}</p>
          <p className="text-sm text-stone-600">
            <span className="tabular-nums text-stone-900">{formatVnPhone(result.phoneNumber)}</span>
            {result.nickname ? ` · Biệt danh “${result.nickname}”` : ' · Chưa có biệt danh'}
          </p>
          <IdGroup className="mt-2" items={[{ label: 'Người dùng', id: result.id }]} />
        </div>
        <button
          type="button"
          onClick={() => openUser(result.id)}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-900 hover:border-stone-400"
        >
          Xem hồ sơ
        </button>
      </div>
      {openPost ? (
        <PostDetailModal
          postId={content.postId}
          highlightCommentId={isComment ? content.id : undefined}
          onClose={() => setOpenPost(false)}
        />
      ) : null}
    </section>
  );
}

// Phần nội dung: bài hiện đúng như thẻ bài ở B1 (tác giả, chủ đề, nội dung, ảnh, mã, giờ đăng). Tra bình luận thì bình
// luận ở trên (kèm mã, nút mở đúng chỗ trong bài), bài chứa nó ở dưới.
function ContentBlock({ result, onOpenPost }: { result: RevealResult; onOpenPost: () => void }) {
  const { content } = result;
  const isComment = content.type === 'comment';
  return (
    <div className="bg-stone-25 flex flex-col gap-3 border-b border-stone-200 p-5">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-stone-900">{isComment ? 'Bình luận' : 'Bài đăng'}</span>
        <Pill tone={result.wasAnonymous ? 'warn' : 'neutral'}>
          {result.wasAnonymous ? 'Đăng ẩn danh' : 'Công khai tên'}
        </Pill>
      </div>
      {isComment ? (
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="line-clamp-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-stone-900">
            {content.excerpt || (
              <span className="text-stone-600">(Bình luận không có chữ — sticker / ảnh)</span>
            )}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-stone-600">
            <IdGroup items={[{ label: 'Bình luận', id: content.id }]} />
            <span>
              {new Date(content.createdAt).toLocaleString('vi-VN', {
                timeZone: 'Asia/Ho_Chi_Minh',
              })}
            </span>
            <button
              type="button"
              onClick={onOpenPost}
              className="text-primary ml-auto text-sm font-semibold hover:underline"
            >
              Xem trong bài
            </button>
          </div>
        </div>
      ) : null}
      {result.post ? (
        <div className={isComment ? 'flex flex-col gap-2' : undefined}>
          {isComment ? <span className="text-xs font-medium text-stone-600">Thuộc bài</span> : null}
          <div className="rounded-xl border border-stone-200 bg-white p-4">
            <ReportPostPreview post={result.post} />
          </div>
        </div>
      ) : (
        <p className="text-sm text-stone-600">Không tải được bài đăng.</p>
      )}
    </div>
  );
}
