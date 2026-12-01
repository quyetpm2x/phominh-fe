'use client';

import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { BroadcastAudienceField } from '@/components/broadcast-audience';
import { BroadcastHistory } from '@/components/broadcast-history';
import { BroadcastSendPanel } from '@/components/broadcast-send-panel';
import { useConfirm } from '@/components/confirm-dialog';
import { useAdminErrorText, useAdminResource } from '@/hooks/useAdminResource';
import { useBroadcastAudience } from '@/hooks/useBroadcastAudience';
import { usePendingAction } from '@/hooks/usePendingAction';
import { PILOT_AREA_OPTIONS_PATH, type PilotAreaOption } from '@/hooks/usePilotAreas';
import { adminFetch } from '@/lib/adminApi';
import { audienceReady } from '@/lib/broadcast-audience';
import { FIELD, FIELD_LABEL } from '@/lib/field-styles';

const PREVIEW_PATH = '/api/admin/broadcast-previews';
const SEND_PATH = '/api/admin/broadcasts';
const TITLE_MAX = 80;
const BODY_MAX = 300;

// Thông báo hàng loạt: soạn bên trái, bên phải xem trước như trên điện thoại + tính số người nhận rồi mới gửi được.
function useBroadcast() {
  const { call, pending, error } = useBroadcastRequest();
  const areas = useAdminResource<PilotAreaOption[]>(PILOT_AREA_OPTIONS_PATH);
  const [title, setTitle] = React.useState('');
  const [body, setBody] = React.useState('');
  const [preview, setPreview] = React.useState<number | null>(null);
  const [sent, setSent] = React.useState<number | null>(null);
  // Đếm lần gửi thành công — lịch sử bên dưới tải lại mỗi lần.
  const [sentTimes, setSentTimes] = React.useState(0);
  const audience = useBroadcastAudience(() => setPreview(null));
  const runPreview = async () => {
    setSent(null);
    const res = await call(PREVIEW_PATH, audience.audience);
    if (res) setPreview(res.recipients);
  };
  const send = async () => {
    const res = await call(SEND_PATH, {
      ...audience.audience,
      title: title.trim(),
      body: body.trim(),
    });
    if (!res) return;
    setSent(res.recipients);
    setSentTimes((n) => n + 1);
    setPreview(null);
    setTitle('');
    setBody('');
    audience.clearPicked();
  };
  const ready =
    title.trim().length >= 3 &&
    body.trim().length >= 3 &&
    audienceReady(audience.mode, audience.areaId, audience.picked.length);
  return {
    sentTimes,
    areas,
    audience,
    pending,
    error,
    title,
    setTitle,
    body,
    setBody,
    preview,
    sent,
    ready,
    runPreview,
    send,
  };
}

/** Hỏi xác nhận (kèm số người nhận đã tính) trước khi gửi thật. */
function useConfirmSend(form: ReturnType<typeof useBroadcast>) {
  const [confirm, confirmDialog] = useConfirm();
  const confirmAndSend = async () => {
    if (form.preview === null) return;
    const count = form.preview.toLocaleString('vi-VN');
    const ok = await confirm({
      title: `Gửi thông báo tới ${count} người?`,
      description: 'Thông báo gửi đi không thu hồi được.',
      confirmLabel: `Gửi tới ${count} người`,
    });
    if (ok) void form.send();
  };
  return { confirmAndSend, confirmDialog };
}

export default function BroadcastPage() {
  const form = useBroadcast();
  const { confirmAndSend, confirmDialog } = useConfirmSend(form);
  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="flex flex-col gap-4">
          <AdminError message={form.error} />
          <fieldset
            disabled={!!form.pending}
            className="flex flex-col gap-6 rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <BroadcastAudienceField
              audience={form.audience}
              areas={form.areas.data}
              areasError={!!form.areas.error}
            />
            <div className="flex flex-col gap-4 border-t border-stone-200 pt-5">
              <h2 className="text-base font-semibold text-stone-900">Nội dung</h2>
              <CountedField
                label="Tiêu đề"
                value={form.title}
                max={TITLE_MAX}
                onChange={form.setTitle}
              />
              <CountedField
                label="Nội dung"
                value={form.body}
                max={BODY_MAX}
                onChange={form.setBody}
                multiline
              />
            </div>
          </fieldset>
        </div>
        <BroadcastSendPanel
          title={form.title}
          body={form.body}
          preview={form.preview}
          sent={form.sent}
          canPreview={form.ready}
          previewing={form.pending === PREVIEW_PATH}
          sending={form.pending === SEND_PATH}
          onPreview={() => void form.runPreview()}
          onSend={() => void confirmAndSend()}
        />
        {confirmDialog}
      </div>
      <BroadcastHistory refreshKey={form.sentTimes} />
    </div>
  );
}

// Ô nhập kèm bộ đếm ký tự; tối thiểu 3 ký tự (khớp DTO backend) — dưới mức đó bộ đếm nhắc ngay dưới ô.
function CountedField(props: {
  label: string;
  value: string;
  max: number;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  const id = React.useId();
  const length = props.value.trim().length;
  const short = length > 0 && length < 3;
  const common = {
    id,
    value: props.value,
    maxLength: props.max,
    'aria-describedby': `${id}-count`,
    'aria-invalid': short,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      props.onChange(event.target.value),
    className: FIELD,
  };
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={FIELD_LABEL}>
          {props.label}
        </label>
        <span id={`${id}-count`} className="text-xs tabular-nums text-stone-600">
          {short ? 'Ít nhất 3 ký tự · ' : ''}
          {props.value.length}/{props.max}
        </span>
      </div>
      {props.multiline ? <textarea rows={4} {...common} /> : <input {...common} />}
    </div>
  );
}

function useBroadcastRequest() {
  const errorText = useAdminErrorText();
  const { pending, run } = usePendingAction();
  const [error, setError] = React.useState<string | null>(null);
  const call = async (path: string, payload: object) =>
    run(path, async () => {
      setError(null);
      try {
        return await adminFetch<{ recipients: number }>(path, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      } catch (err) {
        setError(errorText(err));
        return null;
      }
    });
  return { call, pending, error };
}
