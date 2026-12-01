import * as React from 'react';

import { useConfirm } from '@/components/confirm-dialog';
import { ConsequenceList } from '@/components/consequence-list';
import type { UpdateStatusInput } from '@/hooks/useReportQueue';

export type ReportDecision = 'dismiss' | 'warn' | 'severe' | 'undo';
type ExtraField = 'removePost' | 'hideComment' | 'removeMessage';

const UNDO_MS = 10_000;

/** "Xử lý cả nhóm": số report khác đang chờ về cùng nội dung sẽ nhận cùng quyết định (0 = chỉ report này). */
const groupLine = (groupCount: number) =>
  groupCount > 0
    ? [
        `Áp dụng luôn cho ${groupCount.toLocaleString('vi-VN')} báo cáo khác đang chờ về nội dung này.`,
      ]
    : [];

/** Hộp xác nhận cho từng quyết định — liệt kê hậu quả và có hoàn tác được không. */
function confirmCopy(
  decision: ReportDecision,
  severeLabel: string,
  restorable: boolean,
  groupCount: number,
) {
  const list = (items: string[]) =>
    React.createElement(ConsequenceList, { items: [...items, ...groupLine(groupCount)] });
  if (decision === 'warn')
    return {
      title: 'Cảnh cáo tác giả?',
      description: list([
        'Tác giả nhận thông báo cảnh cáo.',
        'Nội dung giữ nguyên, không trừ điểm uy tín.',
        'Thông báo đã gửi thì không thu hồi được.',
      ]),
      confirmLabel: 'Cảnh cáo',
    };
  if (decision === 'undo')
    return {
      title: 'Hoàn tác xử lý?',
      description: list(
        restorable
          ? [
              'Report chuyển sang "Đã bác".',
              'Nội dung được khôi phục — trừ khi còn report khác cũng đang giữ quyết định gỡ.',
              'Người báo cáo nhận kết quả mới.',
            ]
          : [
              'Report chuyển sang "Đã bác".',
              'Tin nhắn đã thu hồi bị xoá nội dung, không khôi phục được.',
            ],
      ),
      confirmLabel: 'Hoàn tác',
    };
  return {
    title: `${severeLabel}?`,
    description: list(
      restorable
        ? [
            'Người dùng không còn thấy nội dung này.',
            'Tác giả nhận thông báo, không trừ điểm uy tín.',
            'Hoàn tác được ngay sau đó, hoặc sau này ở tab "Đã xử lý".',
          ]
        : [
            'Nội dung tin nhắn bị xoá vĩnh viễn.',
            'Tác giả nhận thông báo.',
            'Không hoàn tác được.',
          ],
    ),
    confirmLabel: severeLabel,
    tone: 'danger' as const,
  };
}

// Quyết định trên 1 report: xác nhận (trừ bác báo cáo — không làm mất gì) → gửi → với gỡ / ẩn thì hiện dải "Hoàn tác"
// 10 giây. Hoàn tác = chuyển report sang "Đã bác", backend tự khôi phục đúng phần report đó đã gỡ. `groupCount` > 0 =
// admin chọn "Xử lý cả nhóm" trên thẻ: gửi applyToGroup, hoàn tác cũng áp cho cả nhóm (để nội dung thật sự hiện lại).
export function useReportDecisions(props: {
  updateStatus: (reportId: string, input: UpdateStatusInput) => Promise<boolean>;
  severeLabel?: string;
  extraField?: ExtraField;
}) {
  const [confirm, confirmDialog] = useConfirm();
  const [undo, setUndo] = React.useState<{
    reportId: string;
    text: string;
    group: boolean;
  } | null>(null);
  const restorable = props.extraField !== 'removeMessage';
  const severeLabel = props.severeLabel ?? 'Xử lý';
  const { updateStatus, extraField } = props;

  React.useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), UNDO_MS);
    return () => window.clearTimeout(timer);
  }, [undo]);

  const decide = React.useCallback(
    async (reportId: string, decision: ReportDecision, groupCount = 0) => {
      const copy = confirmCopy(decision, severeLabel, restorable, groupCount);
      if (decision !== 'dismiss' && !(await confirm(copy))) return;
      const group = groupCount > 0 ? { applyToGroup: true } : {};
      if (decision === 'dismiss' || decision === 'undo') {
        await updateStatus(reportId, { status: 'dismissed', ...group });
        return;
      }
      const severe = decision === 'severe' && extraField;
      const ok = await updateStatus(reportId, {
        status: 'actioned',
        ...(severe ? { [extraField]: true } : {}),
        ...group,
      });
      if (ok && severe && restorable)
        setUndo({ reportId, text: `Đã ${severeLabel.toLowerCase()}`, group: groupCount > 0 });
    },
    [confirm, updateStatus, extraField, restorable, severeLabel],
  );

  const runUndo = React.useCallback(async () => {
    if (!undo) return;
    setUndo(null);
    await updateStatus(undo.reportId, {
      status: 'dismissed',
      ...(undo.group ? { applyToGroup: true } : {}),
    });
  }, [undo, updateStatus]);

  return { decide, confirmDialog, undo, runUndo, closeUndo: () => setUndo(null), restorable };
}
