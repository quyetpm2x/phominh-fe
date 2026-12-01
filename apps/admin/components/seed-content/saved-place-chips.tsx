import { cn } from '@pho-minh/ui';

import { SkeletonBlock } from '@/components/admin-loading';
import { sameLatLng, type LatLng } from '@/lib/seed-location';

export interface QuickPlace extends LatLng {
  id: string;
  name: string;
}

// Hàng nút chọn nhanh vị trí: vị trí đã lưu (có nút xoá) rồi tới tâm các khu thí điểm. Nút trùng toạ độ đang nhập
// được tô đậm.
export function SavedPlaceChips({
  saved,
  areas,
  coords,
  onPick,
  onRemove,
}: {
  saved: QuickPlace[] | null;
  areas: QuickPlace[];
  coords: LatLng | null;
  onPick: (place: QuickPlace) => void;
  onRemove: (id: string) => void;
}) {
  if (saved === null) return <ChipsSkeleton />;
  if (saved.length === 0 && areas.length === 0) {
    return (
      <p className="text-xs text-stone-600">
        Chưa có vị trí nào được lưu. Nhập toạ độ, đặt tên rồi bấm “Lưu vị trí”.
      </p>
    );
  }
  const active = (p: QuickPlace) => Boolean(coords && sameLatLng(coords, p));
  return (
    <div className="space-y-2">
      {saved.length ? (
        <ChipRow label="Đã lưu">
          {saved.map((place) => (
            <SavedChip
              key={place.id}
              place={place}
              active={active(place)}
              onPick={() => onPick(place)}
              onRemove={() => onRemove(place.id)}
            />
          ))}
        </ChipRow>
      ) : null}
      {areas.length ? (
        <ChipRow label="Khu thí điểm">
          {areas.map((place) => (
            <button
              key={place.id}
              type="button"
              onClick={() => onPick(place)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs',
                active(place)
                  ? 'border-primary bg-primary-soft-100 text-primary font-semibold'
                  : 'border-dashed border-stone-300 bg-white text-stone-700 hover:bg-stone-50',
              )}
            >
              {place.name}
            </button>
          ))}
        </ChipRow>
      ) : null}
    </div>
  );
}

function ChipRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-24 shrink-0 text-xs font-semibold text-stone-600">{label}</span>
      {children}
    </div>
  );
}

function SavedChip({
  place,
  active,
  onPick,
  onRemove,
}: {
  place: QuickPlace;
  active: boolean;
  onPick: () => void;
  onRemove: () => void;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center overflow-hidden rounded-full border text-xs',
        active
          ? 'border-primary bg-primary-soft-100 text-primary'
          : 'border-stone-300 bg-white text-stone-800',
      )}
    >
      <button type="button" onClick={onPick} className="py-1.5 pl-3 pr-1.5 font-semibold">
        {place.name}
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Xoá vị trí ${place.name}`}
        className="hover:text-admin-red-text px-2 py-1.5 text-stone-500"
      >
        ×
      </button>
    </span>
  );
}

function ChipsSkeleton() {
  return (
    <div role="status" aria-label="Đang tải vị trí đã lưu" className="flex flex-wrap gap-2">
      {['w-24', 'w-32', 'w-20'].map((width, index) => (
        <SkeletonBlock key={index} label="" className={`h-7 rounded-full ${width}`} />
      ))}
    </div>
  );
}
