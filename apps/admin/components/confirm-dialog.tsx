'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AdminDialog, DialogCancelButton } from '@/components/admin-dialog';

export interface ConfirmOptions {
  /** Nêu hành động + đối tượng, vd "Gửi thông báo tới 1.240 người?", không dùng "Bạn chắc chứ?". */
  title: string;
  /** Hậu quả: mất gì, có hoàn tác được không. */
  description?: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  /** danger: hành động phá huỷ/không hoàn tác (nút đỏ). */
  tone?: 'primary' | 'danger';
}

/**
 * Thay window.confirm bằng hộp thoại admin; render phần tử thứ hai trong JSX.
 * Promise trả true khi xác nhận, false khi Huỷ, Esc hoặc bấm ra ngoài.
 */
export function useConfirm(): [(options: ConfirmOptions) => Promise<boolean>, React.ReactNode] {
  const [request, setRequest] = React.useState<{
    options: ConfirmOptions;
    resolve: (ok: boolean) => void;
  } | null>(null);

  const confirm = React.useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => setRequest({ options, resolve })),
    [],
  );

  const settle = (ok: boolean) => {
    request?.resolve(ok);
    setRequest(null);
  };

  const dialog = request ? <ConfirmDialog options={request.options} onSettle={settle} /> : null;
  return [confirm, dialog];
}

function ConfirmDialog({
  options,
  onSettle,
}: {
  options: ConfirmOptions;
  onSettle: (ok: boolean) => void;
}) {
  const danger = options.tone === 'danger';
  return (
    <AdminDialog
      title={options.title}
      description={options.description}
      onClose={() => onSettle(false)}
    >
      {(close) => (
        <div className="mt-5 flex justify-end gap-2">
          {/* showModal() focus vào nút đầu tiên, nên để Huỷ đứng trước cho an toàn. */}
          <DialogCancelButton
            label={options.cancelLabel}
            className="border-border rounded-md border bg-white px-3.5 py-2 text-xs font-medium"
          />
          <button
            type="button"
            onClick={() => close(() => onSettle(true))}
            className={cn(
              'rounded-md px-3.5 py-2 text-xs font-semibold text-white',
              danger
                ? 'bg-admin-red hover:bg-admin-red-text'
                : 'bg-primary hover:bg-admin-wine-dark',
            )}
          >
            {options.confirmLabel}
          </button>
        </div>
      )}
    </AdminDialog>
  );
}
