'use client';

import { cn } from '@pho-minh/ui';

import { AdminSelect } from '@/components/admin-select';
import { AdminUserPicker } from '@/components/admin-user-picker';
import type { AdminUserListItem } from '@/hooks/useAdminUsers';
import type { useBroadcastAudience } from '@/hooks/useBroadcastAudience';
import type { PilotAreaOption } from '@/hooks/usePilotAreas';
import { addPicked, MAX_PICKED_USERS, type AudienceMode } from '@/lib/broadcast-audience';

const MODES: { value: AudienceMode; title: string; detail: string }[] = [
  { value: 'all', title: 'Toàn bộ', detail: 'Mọi tài khoản đang hoạt động' },
  { value: 'area', title: 'Theo khu', detail: 'Người có Nhà trong 1 khu thí điểm' },
  {
    value: 'users',
    title: 'Chọn từng người',
    detail: `Tìm theo SĐT hoặc tên, tối đa ${MAX_PICKED_USERS}`,
  },
];

type Audience = ReturnType<typeof useBroadcastAudience>;

// Khối "Gửi tới ai" của A6: 3 chế độ là radio thật (bàn phím mũi tên như radio gốc); chỉ chế độ đang chọn mới hiện phần
// nhập thêm — chọn khu, hoặc tìm và chọn từng người.
export function BroadcastAudienceField({
  audience,
  areas,
  areasError,
}: {
  audience: Audience;
  areas: PilotAreaOption[] | null;
  areasError: boolean;
}) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-3 text-base font-semibold text-stone-900">Gửi tới ai</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {MODES.map((mode) => (
          <label key={mode.value} className="relative cursor-pointer">
            <input
              type="radio"
              name="broadcast-audience"
              value={mode.value}
              checked={audience.mode === mode.value}
              onChange={() => audience.setMode(mode.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                'flex h-full flex-col gap-0.5 rounded-lg border bg-white px-3.5 py-3',
                'border-stone-300 hover:border-stone-500',
                'peer-checked:border-primary peer-checked:bg-primary-soft-100 peer-checked:ring-primary peer-checked:ring-1',
                // Radio thật bị ẩn (sr-only) nên vòng focus vẽ lên thẻ hiển thị.
                'peer-focus-visible:ring-primary peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2',
              )}
            >
              <span className="text-sm font-semibold text-stone-900">{mode.title}</span>
              <span className="text-xs text-stone-600">{mode.detail}</span>
            </span>
          </label>
        ))}
      </div>
      {audience.mode === 'area' ? (
        <AdminSelect
          label="Khu thí điểm"
          hint={areasError ? 'Không tải được danh sách khu. Thử tải lại trang.' : undefined}
          value={audience.areaId}
          onChange={audience.setAreaId}
          placeholder="Chọn khu…"
          loading={!areas && !areasError}
          disabled={!areas?.length}
          options={(areas ?? []).map((area) => ({ value: area.id, label: area.name }))}
        />
      ) : null}
      {audience.mode === 'users' ? <PickUsers audience={audience} /> : null}
    </fieldset>
  );
}

function PickUsers({ audience }: { audience: Audience }) {
  return (
    <div className="bg-stone-25 rounded-lg border border-stone-200 p-3.5">
      <AdminUserPicker
        selectedIds={new Set(audience.picked.map((user) => user.id))}
        onPick={(user) => audience.setPicked(addPicked(audience.picked, user))}
        onUnpick={(user) =>
          audience.setPicked(audience.picked.filter((item) => item.id !== user.id))
        }
      />
      <PickedList picked={audience.picked} onPickedChange={audience.setPicked} />
    </div>
  );
}

function PickedList({
  picked,
  onPickedChange,
}: {
  picked: AdminUserListItem[];
  onPickedChange: (next: AdminUserListItem[]) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold text-stone-700" aria-live="polite">
        Đã chọn <span className="tabular-nums">{picked.length}</span>/{MAX_PICKED_USERS} người
        {picked.length === 0 ? '. Tìm rồi bấm vào người cần gửi.' : ''}
      </p>
      {picked.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {picked.map((user) => (
            <li
              key={user.id}
              className="flex items-center gap-1 rounded-full border border-stone-200 bg-white py-1 pl-3 pr-1 text-xs text-stone-900"
            >
              <span>{user.name}</span>
              <span className="tabular-nums text-stone-600">{user.phoneNumber}</span>
              <button
                type="button"
                onClick={() => onPickedChange(picked.filter((item) => item.id !== user.id))}
                aria-label={`Bỏ ${user.name} khỏi danh sách nhận`}
                className="grid size-5 place-items-center rounded-full text-stone-600 hover:bg-stone-100 hover:text-stone-900"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="size-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 4l8 8M12 4l-8 8" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
