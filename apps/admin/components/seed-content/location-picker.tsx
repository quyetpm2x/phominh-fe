'use client';

import { SavedPlaceChips, type QuickPlace } from './saved-place-chips';

import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';
import { mapsUrl, parseLatLng, type LatLng } from '@/lib/seed-location';

const INPUT = `${FIELD} mt-1.5 font-normal`;

export interface LocationPickerProps {
  coordsText: string;
  onCoordsText: (text: string) => void;
  name: string;
  onName: (name: string) => void;
  /** Vị trí đã lưu (xoá được) + tâm khu thí điểm (chỉ chọn). */
  saved: QuickPlace[] | null;
  areas: QuickPlace[];
  onRemoveSaved: (id: string) => void;
  onSave: () => void;
  saving: boolean;
  /** Toạ độ + tên đang nhập đã trùng 1 vị trí đã lưu. */
  alreadySaved: boolean;
}

/** Bấm chọn 1 vị trí có sẵn / bấm "Dùng toạ độ này" → khung vị trí gọn lại. */
type PickerProps = LocationPickerProps & { onDone: () => void };

// Vị trí đặt bài khởi động: dán toạ độ (từ Google Maps) + đặt tên để lưu dùng lại; hoặc bấm 1 vị trí đã lưu / khu thí điểm.
export function LocationPicker(props: PickerProps) {
  const coords = parseLatLng(props.coordsText);
  const invalid = props.coordsText.trim() !== '' && !coords;
  const canSave = Boolean(coords) && props.name.trim() !== '' && !props.alreadySaved;
  const pick = (place: QuickPlace) => {
    props.onCoordsText(`${place.lat}, ${place.lng}`);
    props.onName(place.name);
    props.onDone();
  };
  return (
    <div className="space-y-3">
      <SavedPlaceChips
        saved={props.saved}
        areas={props.areas}
        coords={coords}
        onPick={pick}
        onRemove={props.onRemoveSaved}
      />
      <CoordsInputs {...props} invalid={invalid} canSave={canSave} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CoordsHint invalid={invalid} coords={coords} />
        <button
          type="button"
          onClick={props.onDone}
          disabled={!coords}
          className="bg-primary rounded-lg px-3.5 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Dùng vị trí này
        </button>
      </div>
    </div>
  );
}

function CoordsHint({ invalid, coords }: { invalid: boolean; coords: LatLng | null }) {
  if (invalid) {
    return <p className="text-admin-red-text text-xs">Toạ độ cần dạng “21.0285, 105.8542”.</p>;
  }
  if (!coords) {
    return (
      <p className="text-xs text-stone-600">
        Trên Google Maps: chuột phải vào điểm cần đăng → bấm dòng toạ độ để sao chép.
      </p>
    );
  }
  return (
    <a
      href={mapsUrl(coords)}
      target="_blank"
      rel="noreferrer"
      className="text-primary inline-block text-xs font-semibold hover:underline"
    >
      Kiểm tra vị trí trên Google Maps ↗
    </a>
  );
}

function CoordsInputs(props: LocationPickerProps & { invalid: boolean; canSave: boolean }) {
  const { invalid, canSave } = props;
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
      <label className={FIELD_LABEL}>
        Toạ độ
        <span className={FIELD_HINT}>Vĩ độ, kinh độ — dán thẳng từ Google Maps</span>
        <input
          value={props.coordsText}
          onChange={(e) => props.onCoordsText(e.target.value)}
          placeholder="21.028511, 105.804817"
          inputMode="decimal"
          aria-invalid={invalid}
          className={`${INPUT} tabular-nums`}
        />
      </label>
      <label className={FIELD_LABEL}>
        Tên vị trí
        <span className={FIELD_HINT}>Để lưu dùng lại và lọc danh sách</span>
        <input
          value={props.name}
          onChange={(e) => props.onName(e.target.value)}
          placeholder="VD: Ngõ 18 Phố Huế"
          maxLength={80}
          className={INPUT}
        />
      </label>
      <button
        type="button"
        onClick={props.onSave}
        disabled={!canSave || props.saving}
        className="border-primary text-primary hover:bg-primary-soft-100 rounded-lg border bg-white px-3.5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:border-stone-300 disabled:text-stone-500 disabled:hover:bg-white"
      >
        {props.alreadySaved ? 'Đã lưu ✓' : props.saving ? 'Đang lưu…' : 'Lưu vị trí'}
      </button>
    </div>
  );
}
