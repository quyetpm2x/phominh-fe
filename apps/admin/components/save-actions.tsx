'use client';

import { cn } from '@pho-minh/ui';

import { LoadingButton } from '@/components/admin-loading';

/** Cặp nút Huỷ + Lưu của 1 nhóm đang sửa. `onSave` bỏ trống = nút submit của <form> bao ngoài. */
export function SaveActions(props: {
  label: string;
  saving: boolean;
  disabled?: boolean;
  onCancel: () => void;
  onSave?: () => void;
  className?: string;
}) {
  return (
    <div className={cn('flex gap-1.5', props.className)}>
      <button
        type="button"
        onClick={props.onCancel}
        className="rounded-lg px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
      >
        Huỷ
      </button>
      <LoadingButton
        type={props.onSave ? 'button' : 'submit'}
        loading={props.saving}
        disabled={props.disabled}
        onClick={props.onSave}
        className="bg-primary hover:bg-admin-wine-dark rounded-lg px-3.5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {props.label}
      </LoadingButton>
    </div>
  );
}
