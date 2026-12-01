'use client';

import { cn } from '@pho-minh/ui';
import dynamic from 'next/dynamic';

import { AreaForm } from './area-form';

import type { AreaWorkspace } from '@/hooks/useAreaWorkspace';
import type { usePilotAreaEditor } from '@/hooks/usePilotAreaEditor';
import type { PilotAreaItem } from '@/hooks/usePilotAreas';
import type { GeoCircle } from '@/lib/geo';
import { draftCircle } from '@/lib/pilot-area-form';

// MapLibre đụng tới `window` ngay khi nạp → chỉ nạp trên trình duyệt.
const AreasMap = dynamic(() => import('./areas-map'), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse bg-stone-100" />,
});

type Editor = ReturnType<typeof usePilotAreaEditor>;

// Vùng làm việc E2: bản đồ mọi khu; đang thêm / sửa thì form đứng bên trái bản đồ — bấm bản đồ đặt tâm, kéo bán kính
// thấy ngay vòng xem trước. Bản đồ giữ nguyên khi mở / đóng form (không nạp lại).
export function AreaWorkspaceView({ editor, ws }: { editor: Editor; ws: AreaWorkspace }) {
  const areas = editor.areas ?? [];
  const editing = editor.editing;
  const editedArea = areas.find((area) => area.id === editing) ?? null;
  const preview = editing ? draftCircle(ws.draft) : null;

  return (
    <div
      className={cn(
        'grid border-b border-stone-200',
        editing && 'lg:grid-cols-[23rem_minmax(0,1fr)]',
      )}
    >
      {editing ? <EditorPanel editor={editor} ws={ws} editedArea={editedArea} /> : null}
      <div
        className={cn(
          'relative min-h-0',
          editing ? 'h-[28rem] lg:h-auto lg:min-h-[max(36rem,72vh)]' : 'h-[max(28rem,68vh)]',
        )}
      >
        <AreasMap
          areas={areas}
          focusId={ws.focusId}
          editingId={editing === 'new' ? null : editing}
          draft={preview}
          onPick={editing ? ws.pick : undefined}
          fitKey={[editing, ws.focusId, ws.centerJumps, areas.length].join('|')}
          fitTo={mapFit(areas, ws, preview, editing === 'new')}
        />
        {editing && !preview ? <PickHint /> : null}
      </div>
    </div>
  );
}

/** Khung bản đồ nên ôm: khu đang sửa / tâm vừa nhập → vòng xem trước; khu đang chọn → khu đó; còn lại → mọi khu. */
function mapFit(
  areas: PilotAreaItem[],
  ws: AreaWorkspace,
  preview: GeoCircle | null,
  creating: boolean,
): GeoCircle[] {
  if (preview && (!creating || ws.centerJumps > 0)) return [preview];
  const focused = areas.find((area) => area.id === ws.focusId);
  return focused ? [focused] : areas;
}

function EditorPanel({
  editor,
  ws,
  editedArea,
}: {
  editor: Editor;
  ws: AreaWorkspace;
  editedArea: PilotAreaItem | null;
}) {
  return (
    <div className="bg-stone-25 border-b border-stone-200 p-5 lg:border-b-0 lg:border-r">
      <AreaForm
        key={editor.editing}
        title={editedArea ? `Sửa khu “${editedArea.name}”` : 'Khu vực mới'}
        draft={ws.draft}
        onDraftChange={ws.setDraft}
        onCenterEntered={ws.centerEntered}
        original={editedArea ?? undefined}
        submitLabel={editedArea ? 'Lưu thay đổi' : 'Tạo khu vực'}
        saving={editedArea ? editor.savingId === editedArea.id : editor.creating}
        error={editor.error}
        onCancel={() => editor.setEditing(null)}
        onSubmit={(value, patch) =>
          void (editedArea ? editor.saveEdit(editedArea, value, patch) : editor.saveNew(value))
        }
      />
    </div>
  );
}

function PickHint() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center px-4">
      <p className="rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-medium text-stone-800 shadow-[0_2px_8px_rgba(36,5,15,0.12)]">
        Bấm vào bản đồ để đặt tâm khu vực
      </p>
    </div>
  );
}
