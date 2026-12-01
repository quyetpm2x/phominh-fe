'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AdminDialog } from '@/components/admin-dialog';
import { ConsequenceList } from '@/components/consequence-list';
import { DialogSubmitFooter } from '@/components/dialog-submit-footer';
import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';

const MIN_REASON = 5;

export interface ModerationCopy {
  title: string;
  description: readonly string[];
  confirmLabel: string;
  /** Mặc định true (ẩn); bỏ ẩn thì nút thường. */
  danger?: boolean;
}

// Hộp xác nhận ẩn / bỏ ẩn bài, bình luận (J1 và modal chi tiết bài): cùng kiểu AdminDialog với mọi hộp xác nhận khác, bắt buộc
// lý do ≥ 5 ký tự (HidePostDto / HideCommentDto phía backend). Ẩn xong mới đóng; lỗi thì giữ hộp để thử lại.
export function HideReasonDialog(
  props: ModerationCopy & {
    loading: boolean;
    /** true = ẩn xong, hộp tự đóng có hiệu ứng. */
    onConfirm: (reason: string) => Promise<boolean>;
    onClose: () => void;
  },
) {
  const [reason, setReason] = React.useState('');
  const tooShort = reason.trim().length < MIN_REASON;
  return (
    <AdminDialog
      title={props.title}
      description={<ConsequenceList items={props.description} />}
      onClose={props.onClose}
      className="max-w-md"
    >
      {(close) => (
        <form
          className="mt-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!tooShort) void props.onConfirm(reason.trim()).then((ok) => ok && close());
          }}
        >
          <label className={FIELD_LABEL}>
            Lý do
            <span className={FIELD_HINT}>
              Bắt buộc, tối thiểu {MIN_REASON} ký tự. Lưu vào nhật ký thao tác.
            </span>
            <textarea
              value={reason}
              autoFocus
              rows={3}
              onChange={(event) => setReason(event.target.value)}
              placeholder="VD: Nội dung phản cảm, spam quảng cáo…"
              className={cn(FIELD, 'mt-1.5 resize-y font-normal')}
            />
          </label>
          <DialogSubmitFooter
            submitLabel={props.confirmLabel}
            loading={props.loading}
            disabled={tooShort}
            danger={props.danger ?? true}
          />
        </form>
      )}
    </AdminDialog>
  );
}
