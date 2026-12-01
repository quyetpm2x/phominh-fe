import type { LocationPickerProps } from '@/components/seed-content/location-picker';
import type { PilotAreaOption } from '@/hooks/usePilotAreas';
import { useSeedLocations } from '@/hooks/useSeedLocations';
import type { useSeedPostForm } from '@/hooks/useSeedPostForm';
import { parseLatLng, sameLatLng } from '@/lib/seed-location';

// Nối ô vị trí của form với danh sách vị trí đã lưu + khu thí điểm. Trả props cho LocationPicker (tên vị trí của bài cũ
// trong danh sách do server tính).
export function useSeedLocationPicker(
  form: ReturnType<typeof useSeedPostForm>,
  areas: PilotAreaOption[] | null | undefined,
) {
  const saved = useSeedLocations();
  const coords = parseLatLng(form.coordsText);
  const name = form.locationName.trim();
  const alreadySaved = Boolean(
    coords && saved.locations?.some((l) => l.name === name && sameLatLng(l, coords)),
  );
  const areaPlaces = (areas ?? []).map((a) => ({ id: a.id, name: a.name, lat: a.lat, lng: a.lng }));

  const picker: LocationPickerProps = {
    coordsText: form.coordsText,
    onCoordsText: form.setCoordsText,
    name: form.locationName,
    onName: form.setLocationName,
    // Khu thí điểm chưa tải xong thì coi như danh sách chưa sẵn sàng → chip hiện khung xương, không báo "chưa có vị trí".
    saved: areas ? saved.locations : null,
    areas: areaPlaces,
    onRemoveSaved: (id) => void saved.remove(id),
    onSave: () => {
      if (coords && name) void saved.save({ name, ...coords });
    },
    saving: saved.saving,
    alreadySaved,
  };
  return { picker, error: saved.error };
}
