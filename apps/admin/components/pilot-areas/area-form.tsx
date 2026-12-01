'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { TextField } from './text-field';

import { AdminError } from '@/components/admin-error';
import { SaveActions } from '@/components/save-actions';
import { FIELD, FIELD_HINT, FIELD_LABEL } from '@/lib/field-styles';
import {
  changedFields,
  isLocationChange,
  parseAreaDraft,
  parseDecimal,
  RADIUS_MAX_KM,
  RADIUS_MIN_KM,
  splitCoordinatePair,
  type PilotAreaDraft,
  type PilotAreaErrors,
  type PilotAreaValue,
} from '@/lib/pilot-area-form';

// Form dùng chung cho Thêm và Sửa khu (đặt cạnh bản đồ). Nội dung ô do nơi gọi giữ (`draft`) để bản đồ vẽ vòng xem
// trước và bấm bản đồ đặt được tâm. Sửa: truyền `original` → nút Lưu chỉ bật khi có thay đổi, onSubmit nhận kèm
// `patch` (chỉ trường đã đổi). Lỗi validate hiện dưới từng ô sau lần bấm Lưu đầu tiên.
export function AreaForm(props: {
  title: string;
  draft: PilotAreaDraft;
  onDraftChange: (draft: PilotAreaDraft) => void;
  /** Gõ / dán xong toạ độ → bản đồ bay tới tâm mới. */
  onCenterEntered: () => void;
  original?: PilotAreaValue;
  submitLabel: string;
  saving: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (value: PilotAreaValue, patch: Partial<PilotAreaValue>) => void;
}) {
  const { draft } = props;
  const [errors, setErrors] = React.useState<PilotAreaErrors | null>(null);
  const parsed = parseAreaDraft(draft);
  const patch = parsed.value && props.original ? changedFields(props.original, parsed.value) : {};
  const unchanged = Boolean(props.original && parsed.value && Object.keys(patch).length === 0);

  const set = (next: Partial<PilotAreaDraft>) => {
    const merged = { ...draft, ...next };
    props.onDraftChange(merged);
    if (errors) setErrors(parseAreaDraft(merged).errors ?? {});
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!parsed.value) return setErrors(parsed.errors);
    setErrors(null);
    props.onSubmit(parsed.value, patch);
  };

  return (
    <form onSubmit={submit} noValidate aria-label={props.title} className="flex flex-col gap-5">
      <h3 className="text-base font-semibold text-stone-900">{props.title}</h3>
      <TextField
        label="Tên khu vực"
        value={draft.name}
        error={errors?.name}
        placeholder="VD: Phường Bến Nghé"
        onChange={(name) => set({ name })}
      />
      <CenterFields
        draft={draft}
        errors={errors ?? {}}
        onChange={set}
        onEntered={props.onCenterEntered}
      />
      <RadiusField value={draft.radiusKm} error={errors?.radiusKm} onChange={set} />
      <ResidentsField draft={draft} errors={errors ?? {}} onChange={set} />
      {props.original && isLocationChange(patch) ? <LocationChangeNote /> : null}
      <AdminError message={props.error} className="rounded-lg px-4 py-3 text-sm" />
      <SaveActions
        label={props.submitLabel}
        saving={props.saving}
        disabled={unchanged}
        onCancel={props.onCancel}
        className="justify-end border-t border-stone-200 pt-4"
      />
    </form>
  );
}

function CenterFields({
  draft,
  errors,
  onChange,
  onEntered,
}: {
  draft: PilotAreaDraft;
  errors: PilotAreaErrors;
  onChange: (next: Partial<PilotAreaDraft>) => void;
  onEntered: () => void;
}) {
  // Dán "10.7769, 106.7009" từ Google Maps vào ô vĩ độ hoặc kinh độ → điền luôn cả hai ô.
  const pastePair = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pair = splitCoordinatePair(event.clipboardData.getData('text'));
    if (!pair) return;
    event.preventDefault();
    onChange({ lat: pair[0], lng: pair[1] });
    onEntered();
  };
  return (
    <fieldset className="space-y-2">
      <legend className={FIELD_LABEL}>Tâm khu vực</legend>
      <p className={FIELD_HINT}>
        Bấm lên bản đồ để đặt tâm, hoặc dán cặp toạ độ chép từ Google Maps vào một ô.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Vĩ độ"
          compactLabel
          value={draft.lat}
          error={errors.lat}
          placeholder="21.0285"
          numeric
          onPaste={pastePair}
          onBlur={onEntered}
          onChange={(lat) => onChange({ lat })}
        />
        <TextField
          label="Kinh độ"
          compactLabel
          value={draft.lng}
          error={errors.lng}
          placeholder="105.8542"
          numeric
          onPaste={pastePair}
          onBlur={onEntered}
          onChange={(lng) => onChange({ lng })}
        />
      </div>
    </fieldset>
  );
}

function RadiusField({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (next: Partial<PilotAreaDraft>) => void;
}) {
  const id = React.useId();
  const numeric = parseDecimal(value);
  const sliderValue = Math.min(RADIUS_MAX_KM, Math.max(RADIUS_MIN_KM, numeric ?? RADIUS_MIN_KM));
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={`${id}-text`} className={FIELD_LABEL}>
          Bán kính
        </label>
        <span className={FIELD_HINT}>0,5–20 km</span>
      </div>
      <div className="flex items-center gap-3">
        <input
          type="range"
          aria-label="Kéo để chỉnh bán kính"
          min={RADIUS_MIN_KM}
          max={RADIUS_MAX_KM}
          step={0.5}
          value={sliderValue}
          onChange={(event) => onChange({ radiusKm: event.target.value.replace('.', ',') })}
          className="accent-admin-wine h-2 min-w-0 flex-1 cursor-pointer"
        />
        <div className="relative w-24 shrink-0">
          <input
            id={`${id}-text`}
            value={value}
            inputMode="decimal"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => onChange({ radiusKm: event.target.value })}
            className={cn(FIELD, 'pr-9 text-right tabular-nums')}
          />
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-stone-600">
            km
          </span>
        </div>
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-admin-red-text text-xs">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Số dân ước tính (không bắt buộc) — mẫu số tỉ lệ thâm nhập ở Chỉ số tăng trưởng. */
function ResidentsField(props: {
  draft: PilotAreaDraft;
  errors: PilotAreaErrors;
  onChange: (next: Partial<PilotAreaDraft>) => void;
}) {
  return (
    <TextField
      label="Số dân ước tính (không bắt buộc)"
      numeric
      value={props.draft.estimatedResidents}
      error={props.errors.estimatedResidents}
      placeholder="VD: 25.000 — dùng tính tỉ lệ thâm nhập"
      onChange={(estimatedResidents) => props.onChange({ estimatedResidents })}
    />
  );
}

function LocationChangeNote() {
  return (
    <p className="text-admin-amber-text text-sm">
      Đổi tâm hoặc bán kính sẽ thay đổi ai thuộc khu này — sẽ hỏi xác nhận trước khi lưu.
    </p>
  );
}
