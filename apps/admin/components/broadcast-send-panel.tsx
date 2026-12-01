'use client';

import { cn } from '@pho-minh/ui';

import { LoadingButton } from '@/components/admin-loading';

interface SendState {
  preview: number | null;
  sent: number | null;
  canPreview: boolean;
  previewing: boolean;
  sending: boolean;
  onPreview: () => void;
  onSend: () => void;
}

// Cột phải của A6: xem trước thông báo như trên màn khoá điện thoại, rồi tính số người nhận và gửi. Bắt buộc tính số
// người nhận trước khi gửi (tránh bấm nhầm gửi cho cả hệ thống); đổi người nhận thì phải tính lại.
export function BroadcastSendPanel({
  title,
  body,
  ...send
}: SendState & { title: string; body: string }) {
  return (
    <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
      <section aria-label="Xem trước thông báo">
        <h2 className="mb-2 text-sm font-semibold text-stone-900">Người nhận sẽ thấy</h2>
        <NotificationPreview title={title} body={body} />
        <p className="mt-2 text-xs text-stone-600">
          Hiện trong tab Thông báo → Hệ thống, kèm push nếu máy bật thông báo.
        </p>
      </section>
      <SendBox {...send} />
    </aside>
  );
}

function SendBox({ preview, sent, canPreview, previewing, sending, onPreview, onSend }: SendState) {
  const count = preview?.toLocaleString('vi-VN');
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-stone-900">Gửi</h2>
      <p role="status" className="mt-1 min-h-10 text-sm text-stone-700">
        {sent !== null ? (
          <>
            Đã bắt đầu gửi tới{' '}
            <strong className="tabular-nums">{sent.toLocaleString('vi-VN')}</strong> người. Đợt lớn
            có thể mất vài phút. Đã ghi vào nhật ký thao tác.
          </>
        ) : preview !== null ? (
          <>
            Sẽ gửi tới <strong className="tabular-nums">{count}</strong> người.
          </>
        ) : (
          'Tính số người nhận trước khi gửi.'
        )}
      </p>
      <div className="mt-3 flex flex-col gap-2">
        <LoadingButton
          loading={previewing}
          type="button"
          disabled={!canPreview || previewing || sending}
          onClick={onPreview}
          className="border-input rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {preview === null ? 'Tính số người nhận' : 'Tính lại'}
        </LoadingButton>
        <LoadingButton
          loading={sending}
          type="button"
          disabled={!canPreview || sending || previewing || !preview}
          onClick={onSend}
          className="bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {preview ? `Gửi tới ${count} người` : 'Gửi thông báo'}
        </LoadingButton>
      </div>
      {preview === 0 ? (
        <p className="mt-2 text-xs text-stone-700">Không có ai nhận với lựa chọn này.</p>
      ) : null}
      <p className="mt-3 border-t border-stone-200 pt-3 text-xs text-stone-600">
        Thông báo đã gửi không thu hồi được.
      </p>
    </section>
  );
}

// Mô phỏng thẻ thông báo trên màn khoá: tên app, "bây giờ", tiêu đề đậm, nội dung tối đa 4 dòng như push thật.
function NotificationPreview({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white/90 p-3.5 shadow-md">
      <div className="flex items-center gap-2 text-xs text-stone-600">
        <span
          aria-hidden="true"
          className="bg-primary grid size-5 place-items-center rounded-md text-xs font-bold text-white"
        >
          P
        </span>
        <span className="font-semibold uppercase tracking-wide">Phố Mình</span>
        <span className="ml-auto">bây giờ</span>
      </div>
      <p
        className={cn(
          'mt-2 break-words text-sm font-semibold',
          title.trim() ? 'text-stone-900' : 'text-stone-600',
        )}
      >
        {title.trim() || 'Tiêu đề thông báo'}
      </p>
      <p
        className={cn(
          'mt-0.5 line-clamp-4 whitespace-pre-line break-words text-sm',
          body.trim() ? 'text-stone-900' : 'text-stone-600',
        )}
      >
        {body.trim() || 'Nội dung sẽ hiện ở đây.'}
      </p>
    </div>
  );
}
