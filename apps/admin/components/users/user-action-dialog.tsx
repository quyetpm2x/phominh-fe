'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AdminDialog } from '@/components/admin-dialog';
import { AdminError } from '@/components/admin-error';
import { ConsequenceList } from '@/components/consequence-list';
import { DialogSubmitFooter } from '@/components/dialog-submit-footer';
import { useUserAction } from '@/hooks/useUserAction';
import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';
import { minReasonLength, REASON_MAX, type UserAction } from '@/lib/user-action-request';

const DAY_MS = 86_400_000;

/** Hậu quả + ai thấy lý do, mỗi ý 1 dòng — để admin biết mình sắp làm gì trước khi bấm. */
function consequence(action: UserAction, name: string): string[] {
  if (action.kind === 'sessions')
    return [
      `${name} bị đăng xuất khỏi mọi thiết bị, phải đăng nhập lại.`,
      'Lý do chỉ lưu ở nhật ký thao tác.',
    ];
  if (action.kind === 'collaborator')
    return action.on
      ? [`${name} được đánh dấu là cộng tác viên.`, 'Xuất hiện ở màn Cộng tác viên.']
      : [`Bỏ đánh dấu cộng tác viên của ${name}.`];
  if (action.status === 'active')
    return [`${name} dùng lại app bình thường ngay.`, 'Người dùng nhận thông báo đã được mở lại.'];
  if (action.status === 'banned')
    return [
      `${name} bị đăng xuất và không đăng nhập lại được cho tới khi mở lại.`,
      'Người dùng nhận thông báo kèm lý do.',
    ];
  const until = new Date(Date.now() + (action.restrictDays ?? 0) * DAY_MS);
  return [
    `${name} không đăng bài, bình luận, nhắn tin, tin tưởng người khác đến ${until.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}.`,
    'Vẫn xem và tym được; hết hạn tự mở.',
    'Người dùng nhận thông báo kèm lý do.',
  ];
}

// Hộp thoại xác nhận 1 thao tác lên người dùng; có ô lý do khi thao tác cần (khoá, hạn chế, đăng xuất mọi thiết bị).
export function UserActionDialog(props: {
  userId: string;
  userName: string;
  action: UserAction;
  onClose: () => void;
}) {
  const { action } = props;
  const { run, running, error } = useUserAction(props.userId);
  const [reason, setReason] = React.useState('');
  const min = minReasonLength(action);
  const tooShort = reason.trim().length < min;
  const danger = action.kind === 'sessions' || (action.kind === 'status' && !!action.danger);
  return (
    <AdminDialog
      title={`${action.label}?`}
      description={<ConsequenceList items={consequence(action, props.userName)} />}
      onClose={props.onClose}
      className="max-w-md"
    >
      {(close) => (
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (tooShort) return;
            void run(action, reason).then((ok) => ok && close());
          }}
        >
          {action.needsReason ? (
            <label className={FIELD_LABEL}>
              Lý do
              <span className={FIELD_HINT}>
                {min > 1 ? `Tối thiểu ${min} ký tự.` : 'Bắt buộc.'}
              </span>
              <textarea
                value={reason}
                autoFocus
                maxLength={REASON_MAX}
                rows={3}
                onChange={(event) => setReason(event.target.value)}
                className={cn(FIELD, 'mt-1.5 resize-y font-normal')}
              />
            </label>
          ) : null}
          <AdminError message={error} />
          <DialogSubmitFooter
            submitLabel={action.label}
            loading={running}
            disabled={tooShort}
            danger={danger}
          />
        </form>
      )}
    </AdminDialog>
  );
}
