'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { KpiCell } from './kpi-cell';
import { TargetEditor, type KpiTarget } from './target-editor';

import { LoadingButton } from '@/components/admin-loading';
import { useConfirm } from '@/components/confirm-dialog';
import type { CollaboratorStatsItem } from '@/hooks/useCollaborators';
import { peakHourText, teamTotals } from '@/lib/collaborator-kpi';

const HEADERS = [
  'Cộng tác viên',
  'Đăng nhập admin',
  'Bài đăng',
  'Lượt thích',
  'Bình luận',
  'Giờ cao điểm',
];
const CELL = 'px-5 py-3.5 align-top';
const fmt = (n: number) => n.toLocaleString('vi-VN');

export interface CollaboratorTableProps {
  items: CollaboratorStatsItem[];
  /** Bảng đang lọc bớt người — dòng tổng ghi "Đang lọc" thay vì "Cả nhóm". */
  filtered?: boolean;
  savingId: string | null;
  onUnmark: (userId: string) => void;
  onSetTarget: (userId: string, target: KpiTarget) => void;
  /** Bấm vào dòng (hoặc tên) → mở thông tin CTV. */
  onOpen: (userId: string) => void;
}

// Bảng KPI cộng tác viên — số liệu thật đếm từ Post/Vote/Comment theo kỳ đang xem, mục tiêu do admin tự đặt (không lưu
// sẵn %). Dòng cuối là tổng các dòng đang hiện (cả nhóm hoặc theo bộ lọc). Bấm vào dòng mở thông tin CTV; "Mục tiêu" mở
// form ngay dưới dòng; "Gỡ" hỏi xác nhận.
export function CollaboratorTable(props: CollaboratorTableProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [confirm, confirmDialog] = useConfirm();
  const askUnmark = async (item: CollaboratorStatsItem) => {
    const ok = await confirm({
      title: `Gỡ cộng tác viên ${item.name}?`,
      description: item.adminAccount
        ? `Tài khoản đăng nhập admin ${item.adminAccount.email} bị khoá ngay (nhật ký thao tác vẫn giữ). Tài khoản Phố Mình của họ giữ nguyên, chỉ thôi tính KPI.`
        : 'Tài khoản Phố Mình vẫn giữ nguyên, chỉ không còn tính KPI cộng tác viên nữa.',
      confirmLabel: 'Gỡ cộng tác viên',
      tone: 'danger',
    });
    if (ok) props.onUnmark(item.id);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[60rem] text-left text-sm">
        <TableHead />
        <tbody className="divide-y divide-stone-200">
          {props.items.map((item) => (
            <React.Fragment key={item.id}>
              <CollaboratorRow
                item={item}
                editing={editingId === item.id}
                saving={props.savingId === item.id}
                onToggleEdit={() => setEditingId(editingId === item.id ? null : item.id)}
                onUnmark={() => void askUnmark(item)}
                onOpen={() => props.onOpen(item.id)}
              />
              {editingId === item.id ? (
                <tr className="bg-stone-25">
                  <td colSpan={HEADERS.length + 1} className="px-5 py-4">
                    <TargetEditor
                      item={item}
                      saving={props.savingId === item.id}
                      onCancel={() => setEditingId(null)}
                      onSave={(target) => {
                        props.onSetTarget(item.id, target);
                        setEditingId(null);
                      }}
                    />
                  </td>
                </tr>
              ) : null}
            </React.Fragment>
          ))}
        </tbody>
        {props.items.length > 1 ? (
          <TeamTotalsRow items={props.items} filtered={props.filtered === true} />
        ) : null}
      </table>
      {confirmDialog}
    </div>
  );
}

function openUnlessControl(event: React.MouseEvent, onOpen: () => void) {
  if (!(event.target as HTMLElement).closest('button, a, input')) onOpen();
}

/** Cả dòng bấm được bằng chuột; bàn phím / trình đọc màn hình dùng nút tên. Bấm nút Mục tiêu / Gỡ không mở thông tin. */
function CollaboratorRow({
  item,
  editing,
  saving,
  onToggleEdit,
  onUnmark,
  onOpen,
}: {
  item: CollaboratorStatsItem;
  editing: boolean;
  saving: boolean;
  onToggleEdit: () => void;
  onUnmark: () => void;
  onOpen: () => void;
}) {
  return (
    <tr
      onClick={(event) => openUnlessControl(event, onOpen)}
      className={cn('cursor-pointer', editing ? 'bg-admin-wine-soft/50' : 'hover:bg-stone-25')}
    >
      <NameCell item={item} onOpen={onOpen} />
      <td className={CELL}>
        <AdminAccountCell account={item.adminAccount} />
      </td>
      <td className={CELL}>
        <KpiCell label="Bài đăng" count={item.postsCount} target={item.postsTarget} />
      </td>
      <td className={CELL}>
        <KpiCell label="Lượt thích" count={item.votesCount} target={item.votesTarget} />
      </td>
      <td className={CELL}>
        <KpiCell label="Bình luận" count={item.commentsCount} target={item.commentsTarget} />
      </td>
      <td className={cn(CELL, 'tabular-nums text-stone-700')}>{peakHourText(item.peakHour)}</td>
      <td className={cn(CELL, 'whitespace-nowrap text-right')}>
        <button
          type="button"
          onClick={onToggleEdit}
          aria-expanded={editing}
          aria-label={`Mục tiêu KPI của ${item.name}`}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
        >
          Mục tiêu
        </button>
        <LoadingButton
          loading={saving}
          type="button"
          disabled={saving}
          onClick={onUnmark}
          aria-label={`Gỡ cộng tác viên ${item.name}`}
          className="text-admin-red-text hover:bg-admin-red-soft rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50"
        >
          Gỡ
        </LoadingButton>
      </td>
    </tr>
  );
}

/** Tên là nút mở thông tin CTV — đường vào cho bàn phím / trình đọc màn hình (dòng chỉ bấm được bằng chuột). */
function NameCell({ item, onOpen }: { item: CollaboratorStatsItem; onOpen: () => void }) {
  return (
    <th scope="row" className={cn(CELL, 'font-normal')}>
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-label={`Xem thông tin cộng tác viên ${item.name}`}
        className="hover:text-primary focus-visible:ring-primary rounded text-left font-semibold text-stone-900 focus-visible:outline-none focus-visible:ring-2"
      >
        {item.name}
      </button>
      <div className="mt-0.5 text-xs tabular-nums text-stone-600">{item.phoneNumber}</div>
    </th>
  );
}

function TableHead() {
  return (
    <thead className="border-b border-stone-200 text-xs font-semibold text-stone-600">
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
  );
}

function TeamTotalsRow({ items, filtered }: { items: CollaboratorStatsItem[]; filtered: boolean }) {
  const totals = teamTotals(items);
  return (
    <tfoot className="border-t border-stone-200 bg-stone-50 text-sm tabular-nums">
      <tr>
        <th scope="row" className="px-5 py-3 font-semibold text-stone-700">
          {filtered ? 'Đang lọc' : 'Cả nhóm'} · {fmt(items.length)} người
        </th>
        <td />
        <td className="px-5 py-3 font-semibold">{fmt(totals.posts)}</td>
        <td className="px-5 py-3 font-semibold">{fmt(totals.votes)}</td>
        <td className="px-5 py-3 font-semibold">{fmt(totals.comments)}</td>
        <td colSpan={2} />
      </tr>
    </tfoot>
  );
}

function AdminAccountCell({ account }: { account: CollaboratorStatsItem['adminAccount'] }) {
  if (!account) return <span className="text-stone-600">Chưa có</span>;
  return (
    <>
      <div className="max-w-[14rem] truncate text-stone-900">{account.email}</div>
      <div className="mt-0.5 text-xs text-stone-600">
        {fmt(account.permissionKeys.length)} quyền
      </div>
    </>
  );
}
