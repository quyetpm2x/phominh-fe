'use client';

import { LoadingButton } from '@/components/admin-loading';
import { AppAvatar } from '@/components/app-avatar';
import { useConfirm } from '@/components/confirm-dialog';
import { ConsequenceList } from '@/components/consequence-list';
import { Pill } from '@/components/pill';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import {
  countdownLabel,
  daysAgoLabel,
  urgencyOf,
  type PendingDeletionItem,
  type Urgency,
} from '@/lib/data-deletion-format';
import type { Tone } from '@/lib/types';
import { formatVnPhone } from '@/lib/user-list-format';

const HEADERS = ['Người dùng', 'Số điện thoại', 'Ngày yêu cầu', 'Ngày tự xoá', 'Còn lại'];
const CELL = 'px-5 py-3 align-middle';
const TONE: Record<Urgency, Tone> = { overdue: 'bad', soon: 'warn', grace: 'neutral' };

const date = (value: string | Date) =>
  new Date(value).toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

// Bảng yêu cầu xoá (F2), đã xếp gần hạn nhất trước. Tên bấm mở hồ sơ; "Xoá ngay" hỏi xác nhận rồi mới gọi API.
export function DeletionTable(props: {
  rows: PendingDeletionItem[];
  pendingId: string | null;
  onExpedite: (requestId: string) => void;
}) {
  const [confirm, confirmDialog] = useConfirm();
  const ask = (item: PendingDeletionItem) =>
    void confirm({
      title: `Xoá vĩnh viễn tài khoản "${item.name}" ngay?`,
      description: (
        <ConsequenceList
          items={[
            `Số điện thoại ${formatVnPhone(item.phoneNumber)}.`,
            urgencyOf(item, new Date()) === 'overdue'
              ? `Lẽ ra hệ thống đã tự xoá lúc 03:00 ngày ${date(item.deletionAt)} nhưng chưa chạy.`
              : `Không chờ tới lượt tự xoá lúc 03:00 ngày ${date(item.deletionAt)}.`,
            'Tài khoản và mọi dữ liệu liên quan bị xoá hẳn, không thể hoàn tác.',
          ]}
        />
      ),
      confirmLabel: 'Xoá vĩnh viễn',
      tone: 'danger',
    }).then((ok) => ok && props.onExpedite(item.id));

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[52rem] text-left text-sm">
        <thead className="bg-stone-25 border-b border-stone-200 text-xs text-stone-600">
          <tr>
            {HEADERS.map((label) => (
              <th key={label} scope="col" className="px-5 py-2.5 font-semibold">
                {label}
              </th>
            ))}
            <th scope="col" className="px-5 py-2.5">
              <span className="sr-only">Thao tác</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {props.rows.map((item) => (
            <DeletionRow
              key={item.id}
              item={item}
              pending={props.pendingId === item.id}
              onAsk={() => ask(item)}
            />
          ))}
        </tbody>
      </table>
      {confirmDialog}
    </div>
  );
}

function DeletionRow(props: { item: PendingDeletionItem; pending: boolean; onAsk: () => void }) {
  const { item, pending } = props;
  const openUser = useAdminUserModal();
  const now = new Date();
  const urgency = urgencyOf(item, now);
  return (
    <tr className="hover:bg-stone-25 transition-colors">
      <td className={CELL}>
        <button
          type="button"
          onClick={() => openUser(item.userId)}
          title={`Mở hồ sơ ${item.name}`}
          className="group flex max-w-72 items-center gap-3 text-left"
        >
          <AppAvatar name={item.name} size={32} />
          <span className="truncate font-medium text-stone-900 underline-offset-4 group-hover:underline">
            {item.name}
          </span>
        </button>
      </td>
      <td className={`${CELL} whitespace-nowrap tabular-nums text-stone-700`}>
        {formatVnPhone(item.phoneNumber)}
      </td>
      <td className={`${CELL} whitespace-nowrap`}>
        <span className="block tabular-nums text-stone-900">{date(item.requestedAt)}</span>
        <span className="block text-xs text-stone-600">{daysAgoLabel(item.requestedAt, now)}</span>
      </td>
      <td className={`${CELL} whitespace-nowrap`}>
        <span className="block tabular-nums text-stone-900">{date(item.deletionAt)}</span>
        {urgency === 'overdue' ? (
          <span className="text-admin-red-text block text-xs">Hệ thống chưa xoá</span>
        ) : (
          <span className="block text-xs text-stone-600">lúc 03:00</span>
        )}
      </td>
      <td className={CELL}>
        <Pill tone={TONE[urgency]} className="tabular-nums">
          {countdownLabel(item, now)}
        </Pill>
      </td>
      <td className={`${CELL} text-right`}>
        <LoadingButton
          loading={pending}
          type="button"
          disabled={pending}
          onClick={props.onAsk}
          className="border-admin-red-soft-border text-admin-red-text hover:bg-admin-red-soft whitespace-nowrap rounded-md border bg-white px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"
        >
          {pending ? 'Đang xoá…' : 'Xoá ngay'}
        </LoadingButton>
      </td>
    </tr>
  );
}
