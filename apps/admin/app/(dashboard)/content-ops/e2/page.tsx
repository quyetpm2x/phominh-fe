'use client';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, SkeletonBlock } from '@/components/admin-loading';
import { AreaList } from '@/components/pilot-areas/area-list';
import { AreaWorkspaceView } from '@/components/pilot-areas/area-workspace';
import { useAreaWorkspace, type AreaWorkspace } from '@/hooks/useAreaWorkspace';
import { usePilotAreaEditor } from '@/hooks/usePilotAreaEditor';

// Quản lý khu vực thí điểm — E2 (tai-lieu-chuc-nang.md #101). Dữ liệu THẬT từ bảng pilot_areas. isActive KHÔNG
// chặn feed/đăng bài thật — thuần cờ theo dõi nội bộ. Số liệu so sánh: 2 chỉ số tính động qua PostGIS (người
// dùng có Nhà / bài đăng 30 ngày trong bán kính) — KHÔNG có "Retention D7" như bản mock gốc, vì cần cơ chế theo
// dõi cohort riêng chưa xây (mục 107), không bịa số liệu. Bố cục: bản đồ mọi khu (form thêm / sửa mở bên trái bản
// đồ) → thanh lọc (tab trạng thái, tìm tên, sắp xếp) → bảng so sánh.

const BUTTON_PRIMARY =
  'bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2 text-sm font-semibold text-white';
const fmt = (n: number) => n.toLocaleString('vi-VN');

type Editor = ReturnType<typeof usePilotAreaEditor>;

export default function ContentOpsE2Page() {
  const editor = usePilotAreaEditor();
  const ws = useAreaWorkspace(editor.setEditing);
  const { areas, error, editing } = editor;

  return (
    <>
      {/* Đang mở form thì lỗi lưu hiện ngay trong form; còn lại hiện ở đầu trang. */}
      <AdminError message={editing ? null : error} />
      <section
        aria-labelledby="pilot-areas-title"
        className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
      >
        <SectionHeader editor={editor} ws={ws} />
        {areas === null && error ? (
          <LoadFailed onRetry={() => void editor.reload()} />
        ) : areas === null ? (
          <AdminSkeleton compact rows={4} />
        ) : (
          <>
            {areas.length > 0 || editing ? <AreaWorkspaceView editor={editor} ws={ws} /> : null}
            {areas.length === 0 ? (
              editing ? null : (
                <EmptyState onAdd={ws.startNew} />
              )
            ) : (
              <AreaList
                areas={areas}
                editingId={editing === 'new' ? null : editing}
                focusId={ws.focusId}
                togglingId={editor.togglingId}
                onEdit={ws.startEdit}
                onFocus={ws.focus}
                onToggle={(area, next) => void editor.toggle(area, next)}
              />
            )}
          </>
        )}
      </section>
      {editor.confirmDialog}
    </>
  );
}

function SectionHeader({ editor, ws }: { editor: Editor; ws: AreaWorkspace }) {
  if (editor.areas === null && !editor.error) return <HeaderSkeleton />;
  const areas = editor.areas ?? [];
  const active = areas.filter((area) => area.isActive);
  const users = active.reduce((sum, area) => sum + area.userCount, 0);
  const posts = active.reduce((sum, area) => sum + area.postCount, 0);
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-stone-200 px-5 py-4">
      <div className="min-w-0">
        <h2 id="pilot-areas-title" className="text-lg font-semibold text-stone-900">
          Khu vực thí điểm
        </h2>
        {areas.length > 0 ? (
          <dl className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm tabular-nums text-stone-600">
            <Stat value={fmt(areas.length)} label="khu" />
            <Dot />
            <Stat value={fmt(active.length)} label="đang mở" />
            <Dot />
            <Stat
              value={fmt(users)}
              label="người dùng"
              title="Người có Nhà trong các khu đang mở"
            />
            <Dot />
            <Stat value={fmt(posts)} label="bài 30 ngày" title="Bài đăng trong các khu đang mở" />
          </dl>
        ) : (
          <p className="mt-1 text-sm text-stone-600">
            Mỗi khu là 1 vòng tròn quanh tâm; số liệu đếm theo vị trí Nhà và nơi đăng bài.
          </p>
        )}
      </div>
      {editor.editing !== 'new' && areas.length > 0 ? (
        <button type="button" onClick={ws.startNew} className={BUTTON_PRIMARY}>
          Thêm khu vực
        </button>
      ) : null}
    </header>
  );
}

/** Đầu khung lúc đang tải: chỗ dòng số liệu + nút "Thêm khu vực" giữ sẵn, không hiện câu giới thiệu của lúc chưa có khu. */
function HeaderSkeleton() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-stone-200 px-5 py-4">
      <div className="min-w-0">
        <h2 id="pilot-areas-title" className="text-lg font-semibold text-stone-900">
          Khu vực thí điểm
        </h2>
        <SkeletonBlock label="Đang tải số liệu khu vực" className="mt-1 h-5 w-80 max-w-full" />
      </div>
      <SkeletonBlock label="" className="h-9 w-28 rounded-lg" />
    </header>
  );
}

function Stat({ label, value, title }: { label: string; value: string; title?: string }) {
  return (
    <div className="flex items-baseline gap-1" title={title}>
      <dt className="order-2">{label}</dt>
      <dd className="order-1 font-semibold text-stone-900">{value}</dd>
    </div>
  );
}

function Dot() {
  return (
    <span aria-hidden="true" className="text-stone-300">
      ·
    </span>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="px-5 py-12 text-center">
      <p className="text-sm font-semibold text-stone-900">Chưa có khu vực thí điểm nào</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-stone-600">
        Thêm khu đầu tiên để so sánh số liệu, gửi thông báo theo khu và đăng bài khởi động đúng vị
        trí. Đặt tâm bằng cách bấm lên bản đồ.
      </p>
      <button type="button" onClick={onAdd} className={`${BUTTON_PRIMARY} mt-4`}>
        Thêm khu vực
      </button>
    </div>
  );
}

function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="px-5 py-10 text-center">
      <p className="text-sm text-stone-700">Không tải được danh sách khu vực.</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
      >
        Thử lại
      </button>
    </div>
  );
}
