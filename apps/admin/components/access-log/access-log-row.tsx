'use client';

import { cn } from '@pho-minh/ui';

import { IdChip } from '@/components/id-chip';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import { dataTypeMeta, isSystemReason, type AccessLogEntry } from '@/lib/access-log-format';
import { shortId } from '@/lib/action-log-format';
import type { Tone } from '@/lib/types';

const DOT: Record<Tone, string> = {
  ok: 'bg-admin-green',
  warn: 'bg-admin-amber',
  bad: 'bg-admin-red',
  neutral: 'bg-stone-400',
};

const VN_TIME: Intl.DateTimeFormatOptions = {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
};
const clock = (iso: string) => new Date(iso).toLocaleTimeString('vi-VN', VN_TIME);
const full = (iso: string) =>
  new Date(iso).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

const initials = (name: string) =>
  name
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

// 1 lần truy cập dạng dòng thời gian (cùng khuôn A4): giờ · chấm mức nhạy cảm · câu hành động + đối tượng, ai xem, lý do.
// Nhiều lần xem liên tiếp giống hệt nhau gộp thành 1 dòng "× 3" kèm đủ các mốc giờ.
export function AccessLogRow({ entry }: { entry: AccessLogEntry }) {
  const meta = dataTypeMeta(entry.dataType);
  const repeats = entry.times.length;
  return (
    <li className="hover:bg-stone-25 group grid grid-cols-[3rem_1.25rem_minmax(0,1fr)] gap-x-2 px-4 transition-colors sm:px-5">
      <time
        dateTime={entry.createdAt}
        title={full(entry.createdAt)}
        className="pt-3.5 text-sm tabular-nums text-stone-600"
      >
        {clock(entry.createdAt)}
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
          <span className="font-semibold text-stone-900">{meta.action}</span>
          <Target dataType={entry.dataType} label={meta.target} id={entry.targetId} />
          {repeats > 1 ? (
            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-stone-700">
              × {repeats}
            </span>
          ) : null}
        </p>
        <Actor name={entry.adminName} email={entry.adminEmail} />
        <Reason reason={entry.reason} />
        {repeats > 1 ? (
          <p className="mt-1.5 text-xs tabular-nums text-stone-600">
            Các lần xem: {entry.times.map(clock).join(' · ')}
          </p>
        ) : null}
      </div>
    </li>
  );
}

function Reason({ reason }: { reason: string | null }) {
  if (isSystemReason(reason)) {
    return (
      <p className="mt-1.5 text-xs text-stone-600">Ghi tự động khi mở hồ sơ, không cần lý do</p>
    );
  }
  return (
    <p className="mt-2 max-w-2xl break-words text-sm text-stone-900">
      <span className="text-stone-600">Lý do: </span>“{reason}”
    </p>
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

// Người dùng → bấm mở hồ sơ ngay; loại khác → chip sao chép mã đầy đủ.
function Target({ dataType, label, id }: { dataType: string; label: string; id: string }) {
  const openUser = useAdminUserModal();
  if (dataType !== 'user_detail') return <IdChip label={label} id={id} />;
  return (
    <button
      type="button"
      onClick={() => openUser(id)}
      title={`${id} — bấm để mở hồ sơ`}
      className="bg-stone-25 rounded-md border border-stone-200 px-1.5 py-0.5 text-xs tabular-nums text-stone-700 hover:border-stone-400 hover:text-stone-900"
    >
      {label} · {shortId(id)}
    </button>
  );
}
