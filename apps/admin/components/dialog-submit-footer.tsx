'use client';

import { cn } from '@pho-minh/ui';

import { AdminDialogFooter, DialogCancelButton } from '@/components/admin-dialog';
import { LoadingButton } from '@/components/admin-loading';

// Chân hộp thoại có form: nút Huỷ (đóng có hiệu ứng) + nút gửi (submit form bao ngoài). `danger` cho thao tác làm giảm
// bảo mật / không hoàn tác (VD tắt 2FA).
export function DialogSubmitFooter(props: {
  submitLabel: string;
  cancelLabel?: string;
  loading: boolean;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <AdminDialogFooter>
      <DialogCancelButton label={props.cancelLabel} />
      <LoadingButton
        type="submit"
        loading={props.loading}
        disabled={props.disabled}
        className={cn(
          'rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50',
          props.danger ? 'bg-admin-red' : 'bg-primary hover:bg-admin-wine-dark',
        )}
      >
        {props.submitLabel}
      </LoadingButton>
    </AdminDialogFooter>
  );
}
