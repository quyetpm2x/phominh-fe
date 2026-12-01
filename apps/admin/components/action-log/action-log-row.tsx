'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import { actionDetails } from '@/lib/action-log-details';
import { describeAction, shortId, targetLabel, type ActionLogItem } from '@/lib/action-log-format';
import type { Tone } from '@/lib/types';

const DOT: Record<Tone, string> = {
  ok: 'bg-admin-green',
  warn: 'bg-admin-amber',
  bad: 'bg-admin-red',
  neutral: 'bg-stone-400',
};

const initials = (name: string) =>
  name
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

// 1 dòng nhật ký dạng dòng thời gian: giờ · chấm mức độ trên trục · nội dung (thao tác + đối tượng, ai làm, lý do,
// chi tiết). Người làm nằm ngay dưới tiêu đề thay vì cột riêng bên phải — đọc liền 1 mạch, màn hẹp không bị cắt.
export function ActionLogRow({ log }: { log: ActionLogItem }) {
  const meta = describeAction(log);
  const reason = typeof log.metadata?.reason === 'string' ? log.metadata.reason : null;
  const details = actionDetails(log.action, log.metadata);
  return (
    <li className="hover:bg-stone-25 group grid grid-cols-[3rem_1.25rem_minmax(0,1fr)] gap-x-2 px-4 transition-colors sm:px-5">
      <time
        dateTime={log.createdAt}
        title={new Date(log.createdAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
        className="pt-3.5 text-sm tabular-nums text-stone-600"
      >
        {new Date(log.createdAt).toLocaleTimeString('vi-VN', {
          timeZone: 'Asia/Ho_Chi_Minh',
          hour: '2-digit',
          minute: '2-digit',
        })}
      </time>
      <span
        aria-hidden="true"
        className="relative flex justify-center before:absolute before:inset-y-0 before:w-px before:bg-stone-200 group-first:before:top-5 group-last:before:bottom-auto group-last:before:h-5"
      >
        <span
          className={cn(
            'relative mt-[1.2rem] size-2.5 rounded-full ring-4 ring-white',
            DOT[meta.tone],
          )}
        />
      </span>
      <div className="min-w-0 py-3">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-stone-900">{meta.label}</span>
          <Target type={log.targetType} id={log.targetId} />
        </p>
        <Actor name={log.adminName} email={log.adminEmail} />
        {reason ? (
          <p className="mt-2 text-sm text-stone-900">
            <span className="text-stone-600">Lý do: </span>“{reason}”
          </p>
        ) : null}
        {details.length ? (
          <dl className="bg-stone-25 mt-2 grid max-w-2xl grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-lg border border-stone-100 px-3 py-2 text-sm">
            {details.map((row) => (
              <React.Fragment key={row.label}>
                <dt className="text-stone-600">{row.label}</dt>
                <dd className="break-words text-stone-900">{row.value}</dd>
              </React.Fragment>
            ))}
          </dl>
        ) : null}
      </div>
    </li>
  );
}

function Actor({ name, email }: { name: string; email: string }) {
  return (
    <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-stone-600">
      <span
        aria-hidden="true"
        className="bg-primary-soft-100 text-primary grid size-5 flex-none place-items-center rounded-full text-[0.625rem] font-semibold"
      >
        {initials(name)}
      </span>
      <span className="truncate">
        bởi <span className="font-medium text-stone-900">{name}</span>
        <span className="text-stone-600"> · {email}</span>
      </span>
    </p>
  );
}

// Đối tượng: người dùng → bấm mở hồ sơ ngay; loại khác → bấm sao chép ID đầy đủ. Không có ID (toàn bộ người dùng…) → chữ.
function Target({ type, id }: { type: string | null; id: string | null }) {
  const openUser = useAdminUserModal();
  const [copied, setCopied] = React.useState(false);
  const label = targetLabel(type);
  if (!label && !id) return null;
  const chip =
    'rounded-md border border-stone-200 bg-stone-25 px-1.5 py-0.5 text-xs tabular-nums text-stone-700';
  if (!id) return <span className={chip}>{label}</span>;
  const text = `${label ? `${label} · ` : ''}${shortId(id)}`;
  const action = `${chip} hover:border-stone-400 hover:text-stone-900`;
  if (type === 'user') {
    return (
      <button type="button" onClick={() => openUser(id)} title={id} className={action}>
        {text}
      </button>
    );
  }
  return (
    <button
      type="button"
      title={`${id} — bấm để sao chép`}
      onClick={() => {
        void navigator.clipboard?.writeText(id).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        });
      }}
      className={action}
    >
      {copied ? 'Đã chép ID' : text}
    </button>
  );
}
