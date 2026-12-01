'use client';

import * as React from 'react';

import { CommentMedia } from '@/components/comment-media';
import { IdGroup } from '@/components/id-chip';
import { Pill } from '@/components/pill';
import { PostDetailModal } from '@/components/post-detail-modal';
import { ReportQueueView } from '@/components/report-queue-view';
import type { ReportItem } from '@/hooks/useReportQueue';
import { formatDateTime } from '@/lib/format-time';
import { displayName, initials } from '@/lib/post-detail-labels';

// Report bình luận — B2 (tai-lieu-chuc-nang.md #87).
export default function ReportsB2Page() {
  return (
    <ReportQueueView
      endpoint="/api/admin/reports/comments-public"
      severeActionLabel="Ẩn bình luận"
      extraField="hideComment"
      renderContent={(report) => ({ node: <CommentContent report={report} />, canAct: true })}
    />
  );
}

function CommentContent({ report }: { report: ReportItem }) {
  const [open, setOpen] = React.useState(false);
  const comment = report.comment;
  if (!comment) return <div className="text-sm text-stone-600">(Không tìm thấy bình luận)</div>;

  const author = displayName(comment.author.realName, comment.author.nickname);
  return (
    <div className="flex gap-2.5">
      <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-stone-200 text-xs font-semibold text-stone-700">
        {initials(displayName(comment.author.realName, null))}
      </span>
      <div className="min-w-0 flex-1">
        <div className="inline-block max-w-full rounded-2xl bg-stone-50 px-3 py-2">
          <div className="text-foreground text-sm font-semibold">{author}</div>
          {comment.content ? (
            <p className="text-foreground whitespace-pre-wrap break-words text-sm leading-relaxed">
              {comment.content}
            </p>
          ) : null}
          <CommentMedia {...comment} />
        </div>
        <IdGroup
          className="ml-3 mt-2.5"
          items={[
            { label: 'Bình luận', id: comment.id },
            { label: 'Người viết', id: comment.author.id },
            { label: 'Bài', id: comment.postId },
          ]}
        />
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 pl-3 text-xs text-stone-600">
          <span>{formatDateTime(comment.createdAt)}</span>
          {comment.displayMode === 'nickname' && <span>Ẩn danh</span>}
          {comment.isHidden && <Pill tone="bad">Đã bị ẩn trước đó</Pill>}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="text-primary ml-auto text-sm font-semibold hover:underline"
          >
            Xem bài gốc & cuộc bình luận
          </button>
        </div>
      </div>
      {open && (
        <PostDetailModal
          postId={comment.postId}
          highlightCommentId={comment.id}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
