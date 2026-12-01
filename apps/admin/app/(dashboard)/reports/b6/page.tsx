'use client';

import { AdminError } from '@/components/admin-error';
import { ReportQueueView } from '@/components/report-queue-view';
import { RevealForm } from '@/components/reveal-form';
import { StickerMedia } from '@/components/sticker-media';
import type { ReportItem } from '@/hooks/useReportQueue';
import { type RevealedMessageData, useRevealMessage } from '@/hooks/useRevealMessage';
import { formatDateTime } from '@/lib/format-time';
import { displayName } from '@/lib/post-detail-labels';

// Tin nhắn bị người nhận báo cáo. Tin nhắn là nội dung riêng tư nên phải ghi lý do mới xem được, mỗi lần xem đều lưu log (F3).
export default function ReportsB6Page() {
  const { revealed, error, pendingId, reveal } = useRevealMessage();
  return (
    <>
      <AdminError message={error} />
      <ReportQueueView
        endpoint="/api/admin/reports/messages"
        severeActionLabel="Thu hồi tin nhắn"
        extraField="removeMessage"
        renderContent={(report) => {
          const data = revealed[report.id];
          if (data === undefined) {
            return {
              node: (
                <RevealForm
                  pending={pendingId === report.id}
                  onReveal={(reason) => void reveal(report.id, reason)}
                />
              ),
              canAct: false,
            };
          }
          return { node: <RevealedMessage report={report} data={data} />, canAct: true };
        }}
      />
    </>
  );
}

function RevealedMessage({ report, data }: { report: ReportItem; data: RevealedMessageData }) {
  const message = report.message;
  const empty = !data.content && !data.sticker && !data.hasImage;
  return (
    <div>
      <div className="inline-block max-w-full rounded-2xl bg-stone-50 px-3 py-2">
        {data.content ? (
          <p className="text-foreground whitespace-pre-wrap break-words text-sm leading-relaxed">
            {data.content}
          </p>
        ) : null}
        {data.sticker ? <StickerMedia id={data.sticker} /> : null}
        {data.hasImage ? (
          <div className="text-xs text-stone-600">
            Tin nhắn có kèm ảnh (ảnh riêng tư, không hiển thị ở đây)
          </div>
        ) : null}
        {empty ? (
          <div className="text-sm text-stone-600">(Tin nhắn trống hoặc đã bị thu hồi)</div>
        ) : null}
      </div>
      {message ? (
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 pl-3 text-xs text-stone-600">
          <span>{displayName(message.sender.realName, message.sender.nickname)}</span>
          <span>{formatDateTime(message.createdAt)}</span>
          {message.deletedAt ? <span>Đã thu hồi</span> : null}
        </div>
      ) : null}
    </div>
  );
}
