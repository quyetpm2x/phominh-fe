'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { LoadingButton } from '@/components/admin-loading';
import type { CollaboratorStatsItem } from '@/hooks/useCollaborators';
import { FIELD } from '@/lib/field-styles';

export interface KpiTarget {
  postsTarget: number;
  votesTarget: number;
  commentsTarget: number;
}

// Đặt mục tiêu KPI cho 1 CTV (0 = không đặt). Mở ngay dưới dòng của người đó.
export function TargetEditor({
  item,
  saving,
  onSave,
  onCancel,
}: {
  item: CollaboratorStatsItem;
  saving: boolean;
  onSave: (target: KpiTarget) => void;
  onCancel: () => void;
}) {
  const [target, setTarget] = React.useState<KpiTarget>({
    postsTarget: item.postsTarget,
    votesTarget: item.votesTarget,
    commentsTarget: item.commentsTarget,
  });
  const set = (key: keyof KpiTarget) => (value: number) =>
    setTarget((current) => ({ ...current, [key]: value }));

  return (
    <form
      aria-label={`Mục tiêu KPI của ${item.name}`}
      onSubmit={(event) => {
        event.preventDefault();
        onSave(target);
      }}
      className="flex flex-wrap items-end gap-3"
    >
      <NumberField label="Bài đăng" value={target.postsTarget} onChange={set('postsTarget')} />
      <NumberField label="Lượt thích" value={target.votesTarget} onChange={set('votesTarget')} />
      <NumberField
        label="Bình luận"
        value={target.commentsTarget}
        onChange={set('commentsTarget')}
      />
      <p className="basis-full text-xs text-stone-600 sm:order-last">
        Để 0 nếu không đặt mục tiêu cho chỉ số đó.
      </p>
      <div className="ml-auto flex gap-1.5">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
        >
          Huỷ
        </button>
        <LoadingButton
          loading={saving}
          type="submit"
          disabled={saving}
          className="bg-primary hover:bg-admin-wine-dark rounded-lg px-3.5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Lưu mục tiêu
        </LoadingButton>
      </div>
    </form>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block text-xs font-medium text-stone-700">
      {label}
      <input
        type="number"
        min={0}
        step={1}
        value={value}
        // Backend dùng @IsInt — bỏ phần lẻ/NaN ngay tại ô để không bị từ chối khi lưu.
        onChange={(e) => onChange(Math.max(0, Math.trunc(Number(e.target.value)) || 0))}
        className={cn(FIELD, 'mt-1 w-28 tabular-nums')}
      />
    </label>
  );
}
