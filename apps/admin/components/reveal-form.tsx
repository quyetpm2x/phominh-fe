'use client';
import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { LoadingButton } from '@/components/admin-loading';
import { FIELD } from '@/lib/field-styles';

// Tin nhắn bị report là nội dung riêng tư: bắt buộc ghi lý do trước khi xem.
export function RevealForm({
  pending,
  onReveal,
}: {
  pending: boolean;
  onReveal: (reason: string) => void;
}) {
  const [reason, setReason] = React.useState('');
  const canSubmit = reason.trim().length >= 5;

  return (
    <div className="border-admin-amber-soft-border bg-admin-amber-soft rounded-md border p-3">
      <div className="text-admin-amber-text text-xs leading-relaxed">
        Nội dung riêng tư — bắt buộc ghi lý do (ít nhất 5 ký tự) trước khi xem. Mọi lượt mở đều được
        ghi log.
      </div>
      <div className="mt-2 flex gap-2">
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          aria-label="Lý do cần xem tin nhắn (ít nhất 5 ký tự)"
          placeholder="Xác minh nội dung bị báo cáo quấy rối"
          className={cn(FIELD, 'w-auto min-w-0 flex-1')}
        />
        <LoadingButton
          loading={pending}
          type="button"
          disabled={!canSubmit || pending}
          onClick={() => onReveal(reason.trim())}
          className="bg-primary rounded-lg px-3.5 text-xs font-semibold text-white disabled:opacity-50"
        >
          Mở nội dung
        </LoadingButton>
      </div>
    </div>
  );
}
