'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { LoadingButton } from '@/components/admin-loading';
import type { LegalDocumentItem } from '@/hooks/useLegalDocuments';
import { FIELD } from '@/lib/field-styles';
import { formatDateTime, fromLocalInputValue, toLocalInputValue } from '@/lib/legal-doc-format';

type Mode = 'now' | 'schedule';

const PRIMARY =
  'bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50';

// Phát hành 1 bản nháp: ngay, hoặc hẹn giờ (server tự phát hành khi tới giờ). Còn thay đổi chưa lưu thì khoá — phát hành
// phải đúng nội dung đã lưu. Xác nhận cuối cùng do nơi gọi hỏi (onPublishNow / onSchedule).
export function LegalPublishPanel(props: {
  doc: LegalDocumentItem;
  dirty: boolean;
  pending: string | null;
  onPublishNow: () => void;
  onSchedule: (iso: string | null) => void;
}) {
  const { doc, pending } = props;
  const [mode, setMode] = React.useState<Mode>(doc.scheduledPublishAt ? 'schedule' : 'now');
  const [at, setAt] = React.useState(() =>
    toLocalInputValue(new Date(doc.scheduledPublishAt ?? Date.now() + 24 * 3_600_000)),
  );
  const iso = fromLocalInputValue(at);
  const tooSoon = !iso || new Date(iso).getTime() - Date.now() < 60_000;
  const blocked = props.dirty || pending !== null;
  return (
    <section
      aria-labelledby="publish-title"
      className="bg-stone-25 rounded-xl border border-stone-200 p-4"
    >
      <h3 id="publish-title" className="text-sm font-semibold text-stone-900">
        Phát hành
      </h3>
      {doc.scheduledPublishAt ? (
        <p className="text-admin-amber-text mt-1 text-sm font-semibold">
          Đang hẹn phát hành lúc {formatDateTime(doc.scheduledPublishAt)}.
        </p>
      ) : null}
      <ModePicker mode={mode} onChange={setMode} />
      {mode === 'schedule' ? <ScheduleField value={at} invalid={tooSoon} onChange={setAt} /> : null}
      {props.dirty ? (
        <p className="mt-3 text-sm text-stone-700">Lưu nháp trước khi phát hành.</p>
      ) : null}
      <PublishActions
        doc={doc}
        mode={mode}
        pending={pending}
        blocked={blocked}
        tooSoon={tooSoon}
        onPublishNow={props.onPublishNow}
        onSchedule={() => props.onSchedule(iso)}
        onCancelSchedule={() => props.onSchedule(null)}
      />
    </section>
  );
}

function PublishActions(props: {
  doc: LegalDocumentItem;
  mode: Mode;
  pending: string | null;
  blocked: boolean;
  tooSoon: boolean;
  onPublishNow: () => void;
  onSchedule: () => void;
  onCancelSchedule: () => void;
}) {
  const { doc, pending } = props;
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {props.mode === 'now' ? (
        <LoadingButton
          type="button"
          loading={pending === `publish:${doc.id}`}
          disabled={props.blocked}
          onClick={props.onPublishNow}
          className={PRIMARY}
        >
          Phát hành ngay
        </LoadingButton>
      ) : (
        <LoadingButton
          type="button"
          loading={pending === `schedule:${doc.id}`}
          disabled={props.blocked || props.tooSoon}
          onClick={props.onSchedule}
          className={PRIMARY}
        >
          {doc.scheduledPublishAt ? 'Đổi giờ hẹn' : 'Hẹn giờ'}
        </LoadingButton>
      )}
      {doc.scheduledPublishAt ? (
        <button
          type="button"
          disabled={pending !== null}
          onClick={props.onCancelSchedule}
          className="rounded-lg px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-50"
        >
          Huỷ hẹn giờ
        </button>
      ) : null}
    </div>
  );
}

function ModePicker({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return (
    <div role="group" aria-labelledby="publish-title" className="mt-3 flex flex-wrap gap-2">
      {(['now', 'schedule'] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={mode === value}
          onClick={() => onChange(value)}
          className={cn(
            'rounded-lg border px-3 py-2 text-sm',
            mode === value
              ? 'border-primary bg-primary-soft-100 text-primary font-semibold'
              : 'border-stone-300 bg-white text-stone-900 hover:border-stone-500',
          )}
        >
          {value === 'now' ? 'Phát hành ngay' : 'Hẹn giờ phát hành'}
        </button>
      ))}
    </div>
  );
}

function ScheduleField(props: {
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="mt-3 block text-sm text-stone-700">
      Thời điểm có hiệu lực
      <input
        type="datetime-local"
        value={props.value}
        min={toLocalInputValue(new Date(Date.now() + 60_000))}
        aria-invalid={props.invalid}
        onChange={(event) => props.onChange(event.target.value)}
        className={cn(FIELD, 'mt-1.5 w-auto tabular-nums')}
      />
      {props.invalid ? (
        <span className="text-admin-red-text mt-1 block text-xs font-semibold">
          Chọn thời điểm sau hiện tại ít nhất 1 phút.
        </span>
      ) : null}
    </label>
  );
}
