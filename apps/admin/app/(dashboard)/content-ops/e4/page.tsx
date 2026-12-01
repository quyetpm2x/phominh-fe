'use client';

import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { AddCollaboratorDialog } from '@/components/collaborators/add-collaborator-dialog';
import { CollaboratorDetailDialog } from '@/components/collaborators/collaborator-detail-dialog';
import { CollaboratorTable } from '@/components/collaborators/collaborator-table';
import { CollaboratorToolbar } from '@/components/collaborators/collaborator-toolbar';
import { useCollaboratorActions } from '@/hooks/useCollaboratorActions';
import { useCollaborators, type CollaboratorStatsItem } from '@/hooks/useCollaborators';
import {
  DEFAULT_COLLABORATOR_FILTER,
  filterCollaborators,
  goalTabs,
  isCollaboratorFilterNarrowed,
  type CollaboratorFilter,
} from '@/lib/collaborator-filter';
import { periodLabel } from '@/lib/collaborator-kpi';
import { computeRange, todayValue, type RangeMode } from '@/lib/vn-date-range';

const BUTTON_PRIMARY =
  'bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2.5 text-sm font-semibold text-white';

// Quản lý cộng tác viên — E4 (tài liệu bổ sung, thảo luận 2026-08-17, ngoài phạm vi 117 mục gốc). 1 khung: đầu khung
// (giải thích + nút Thêm → hộp thoại 3 bước) → thanh lọc (tab tiến độ, tìm tên / SĐT, tài khoản admin, chọn kỳ KPI) →
// bảng KPI.
export default function ContentOpsE4Page() {
  const [mode, setMode] = React.useState<RangeMode>('month');
  const [value, setValue] = React.useState(() => todayValue('month'));
  const [adding, setAdding] = React.useState(false);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const { dateFrom, dateTo } = computeRange(mode, value);
  const { items, error, setError, reload } = useCollaborators(dateFrom, dateTo);
  const actions = useCollaboratorActions(reload, setError);
  const [filter, setFilter] = React.useState<CollaboratorFilter>(DEFAULT_COLLABORATOR_FILTER);
  const visible = items ? filterCollaborators(items, filter) : null;
  // Lấy từ danh sách mới nhất → đổi kỳ / tải lại thì modal cập nhật theo; CTV vừa bị gỡ thì modal tự đóng.
  const opened = openId ? items?.find((item) => item.id === openId) : undefined;

  return (
    <>
      <AdminError message={error} />
      <section
        aria-labelledby="collaborators-title"
        className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
      >
        <PageHeader onAdd={() => setAdding(true)} />
        <CollaboratorToolbar
          filter={filter}
          onFilter={(patch) => setFilter((current) => ({ ...current, ...patch }))}
          tabs={items && items.length > 0 ? goalTabs(items) : null}
          loading={items === null && !error}
          matched={visible?.length ?? 0}
          period={{
            mode,
            value,
            onChange: (nextMode, nextValue) => {
              setMode(nextMode);
              setValue(nextValue);
            },
          }}
        />
        <TableArea
          items={items}
          visible={visible}
          narrowed={isCollaboratorFilterNarrowed(filter)}
          failed={Boolean(error) && items === null}
          onAdd={() => setAdding(true)}
          onOpen={setOpenId}
          actions={actions}
        />
      </section>
      {opened ? (
        <CollaboratorDetailDialog
          item={opened}
          periodLabel={periodLabel(mode, value)}
          onChanged={() => void reload()}
          onClose={() => setOpenId(null)}
        />
      ) : null}
      {adding ? (
        <AddCollaboratorDialog onDone={() => void reload()} onClose={() => setAdding(false)} />
      ) : null}
    </>
  );
}

function PageHeader({ onAdd }: { onAdd: () => void }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-stone-200 px-5 py-5">
      <div className="min-w-0 max-w-2xl">
        <h2 id="collaborators-title" className="text-lg font-semibold text-stone-900">
          Cộng tác viên
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-stone-600">
          Người đăng bài, thích và bình luận để khởi động khu mới; mỗi CTV có tài khoản riêng vào
          trang admin với quyền giới hạn. Bấm vào 1 người để xem chi tiết hoặc đổi mật khẩu.
        </p>
      </div>
      <button type="button" onClick={onAdd} className={BUTTON_PRIMARY}>
        Thêm cộng tác viên
      </button>
    </header>
  );
}

function TableArea({
  items,
  visible,
  narrowed,
  failed,
  onAdd,
  onOpen,
  actions,
}: {
  items: CollaboratorStatsItem[] | null;
  /** Dòng khớp bộ lọc; null khi chưa tải. */
  visible: CollaboratorStatsItem[] | null;
  narrowed: boolean;
  failed: boolean;
  onAdd: () => void;
  onOpen: (userId: string) => void;
  actions: ReturnType<typeof useCollaboratorActions>;
}) {
  if (failed) return null;
  if (items === null || visible === null) return <AdminSkeleton compact rows={3} />;
  if (items.length === 0) {
    return (
      <div className="px-5 py-12 text-center">
        <p className="text-sm font-semibold text-stone-900">Chưa có cộng tác viên nào</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-stone-600">
          Thêm người đã đăng ký Phố Mình bằng SĐT để theo dõi bài đăng, lượt thích và bình luận của
          họ theo ngày hoặc tháng.
        </p>
        <button type="button" onClick={onAdd} className={`${BUTTON_PRIMARY} mt-4`}>
          Thêm cộng tác viên
        </button>
      </div>
    );
  }
  if (visible.length === 0) {
    return (
      <p className="px-5 py-10 text-center text-sm text-stone-600">
        {narrowed
          ? 'Không có cộng tác viên nào khớp bộ lọc. Thử tìm tên hoặc SĐT khác.'
          : 'Không có cộng tác viên nào trong nhóm tiến độ này ở kỳ đang xem.'}
      </p>
    );
  }
  return (
    <CollaboratorTable
      items={visible}
      filtered={visible.length < items.length}
      savingId={actions.savingId}
      onUnmark={(id) => void actions.unmarkCollaborator(id)}
      onSetTarget={(id, target) => void actions.setKpiTarget(id, target)}
      onOpen={onOpen}
    />
  );
}
