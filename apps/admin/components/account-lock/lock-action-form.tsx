'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { LoadingButton } from '@/components/admin-loading';
import { useUserAction } from '@/hooks/useUserAction';
import { lockActions, type AccountStatus, type LockAction } from '@/lib/accountLockActions';
import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';
import { REASON_MAX } from '@/lib/user-action-request';

const DAY_MS = 86_400_000;

function effect(action: LockAction): string {
  if (action.status === 'active') return 'Gỡ hạn chế / khoá ngay.';
  if (action.status === 'banned') return 'Đăng xuất mọi thiết bị, không đăng nhập lại được.';
  const until = new Date(Date.now() + (action.restrictDays ?? 0) * DAY_MS);
  return `Tới ${until.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}, rồi tự mở.`;
}

// Chọn 1 mức (thẻ chọn kèm hệ quả) → lý do → 1 nút xác nhận mang đúng tên việc sẽ làm. Thay hàng nút bấm-là-chạy cũ.
export function LockActionForm(props: { userId: string; status: AccountStatus }) {
  const actions = lockActions(props.status);
  const [picked, setPicked] = React.useState(0);
  const [reason, setReason] = React.useState('');
  const { run, running, error } = useUserAction(props.userId);
  const action = actions[Math.min(picked, actions.length - 1)];
  if (!action) return null;
  const missingReason = action.needsReason && !reason.trim();
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (missingReason) return;
        void run({ kind: 'status', ...action }, reason).then((ok) => {
          if (!ok) return;
          // Thẻ phía trên tự tải lại qua sự kiện "người dùng đổi" (useUserAction) — không gọi thêm ở đây.
          setReason('');
          setPicked(0);
        });
      }}
    >
      <ActionChoices actions={actions} picked={picked} onPick={setPicked} />
      <label className={FIELD_LABEL}>
        Lý do {action.needsReason ? '' : '(không bắt buộc)'}
        <span className={FIELD_HINT}>Người dùng nhận thông báo kèm lý do này.</span>
        <textarea
          value={reason}
          rows={3}
          maxLength={REASON_MAX}
          onChange={(event) => setReason(event.target.value)}
          placeholder="VD: Đăng tin quảng cáo lặp lại nhiều lần"
          className={cn(FIELD, 'mt-1.5 resize-y font-normal')}
        />
      </label>
      <AdminError message={error} />
      <SubmitRow action={action} missingReason={missingReason} running={running} />
    </form>
  );
}

function ActionChoices(props: {
  actions: LockAction[];
  picked: number;
  onPick: (index: number) => void;
}) {
  const { actions, picked } = props;
  return (
    <fieldset>
      <legend className={FIELD_LABEL}>Xử lý</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {actions.map((item, index) => (
          <label
            key={item.label}
            className={cn(
              'flex cursor-pointer gap-3 rounded-lg border px-3.5 py-3 transition-colors',
              index === picked
                ? item.danger
                  ? 'border-admin-red bg-admin-red/5'
                  : 'border-primary bg-primary-soft-100/60'
                : 'border-stone-200 bg-white hover:border-stone-400',
            )}
          >
            <input
              type="radio"
              name="lock-action"
              checked={index === picked}
              onChange={() => props.onPick(index)}
              className="accent-primary mt-1"
            />
            <span>
              <span
                className={cn(
                  'block text-sm font-semibold',
                  item.danger ? 'text-admin-red-text' : 'text-stone-900',
                )}
              >
                {item.label}
              </span>
              <span className="mt-0.5 block text-xs text-stone-600">{effect(item)}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function SubmitRow(props: { action: LockAction; missingReason: boolean; running: boolean }) {
  const { action, missingReason, running } = props;
  return (
    <div className="flex items-center justify-end gap-3">
      {missingReason ? (
        <span className="text-xs text-stone-600">Nhập lý do để tiếp tục</span>
      ) : null}
      <LoadingButton
        type="submit"
        loading={running}
        disabled={missingReason}
        className={cn(
          'rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50',
          action.danger
            ? 'bg-admin-red hover:bg-admin-red-text'
            : 'bg-primary hover:bg-admin-wine-dark',
        )}
      >
        {action.label}
      </LoadingButton>
    </div>
  );
}
