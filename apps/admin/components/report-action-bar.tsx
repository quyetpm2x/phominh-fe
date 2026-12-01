import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { LoadingButton } from '@/components/admin-loading';
import type { ReportDecision } from '@/hooks/useReportDecisions';

const BUTTON =
  'h-9 rounded-lg px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

// Nút xử lý ở đầu thẻ report (B1/B2/B6), nhẹ → nặng từ trái sang phải: "Bác báo cáo" (giữ nguyên), "Cảnh cáo" (báo tác
// giả), `severeLabel` (gỡ bài / ẩn bình luận / thu hồi tin nhắn). Report đã xử lý thì chỉ còn "Hoàn tác" (bác báo cáo →
// backend khôi phục phần đã gỡ). Mọi quyết định có hậu quả đều qua hộp xác nhận (useReportDecisions).
// Còn report khác đang chờ về cùng nội dung (`otherPending` > 0) thì có ô "Xử lý cả nhóm": quyết định áp cho cả nhóm.
interface ActionBarProps {
  severeLabel?: string;
  actioned: boolean;
  pending: boolean;
  otherPending: number;
  onDecide: (decision: ReportDecision, groupCount: number) => void;
}

export function ReportActionBar({
  severeLabel,
  actioned,
  pending,
  otherPending,
  onDecide,
}: ActionBarProps) {
  const [group, setGroup] = React.useState(false);
  const groupCount = group && !actioned ? otherPending : 0;
  const button = (decision: ReportDecision, label: string, className: string, title: string) => (
    <LoadingButton
      key={decision}
      loading={pending}
      type="button"
      disabled={pending}
      onClick={() => onDecide(decision, groupCount)}
      title={title}
      className={cn(BUTTON, className)}
    >
      {label}
    </LoadingButton>
  );
  if (actioned)
    return button(
      'undo',
      'Hoàn tác',
      'border border-stone-300 bg-white text-stone-900 hover:border-stone-400',
      'Bác báo cáo này và khôi phục nội dung đã gỡ',
    );
  return (
    <div className="flex flex-wrap items-center gap-2">
      {otherPending > 0 ? (
        <GroupToggle count={otherPending} checked={group} disabled={pending} onChange={setGroup} />
      ) : null}
      {button(
        'dismiss',
        'Bác báo cáo',
        'text-stone-700 hover:bg-stone-100 hover:text-stone-900',
        'Nội dung không vi phạm — giữ nguyên',
      )}
      {button(
        'warn',
        'Cảnh cáo',
        'border-admin-red/40 text-admin-red-text hover:bg-admin-red/5 border bg-white',
        'Báo cho tác giả, giữ nguyên nội dung, không trừ điểm uy tín',
      )}
      {severeLabel
        ? button(
            'severe',
            severeLabel,
            'bg-admin-red hover:bg-admin-red-text text-white',
            'Báo cho tác giả, không trừ điểm uy tín',
          )
        : null}
    </div>
  );
}

function GroupToggle(props: {
  count: number;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      className="flex items-center gap-1.5 text-sm text-stone-700"
      title="Áp cùng quyết định cho mọi báo cáo khác đang chờ về nội dung này"
    >
      <input
        type="checkbox"
        checked={props.checked}
        disabled={props.disabled}
        onChange={(event) => props.onChange(event.target.checked)}
        className="accent-primary h-4 w-4"
      />
      Xử lý cả nhóm (+{props.count.toLocaleString('vi-VN')})
    </label>
  );
}
