'use client';

import { Pill } from '@/components/pill';
import { UserAvatar } from '@/components/users/user-list-row';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import { formatDateTime } from '@/lib/format-time';
import {
  eventAttendanceText,
  eventStatusLabel,
  eventWhen,
  type AdminPostEvent,
} from '@/lib/post-extras-format';
import { formatVnPhone } from '@/lib/user-list-format';

// Khối sự kiện trong modal chi tiết bài (chỉ admin thấy): giờ, địa điểm, trạng thái, số người tham gia, số lần đổi giờ và
// danh sách người tham gia — trên app chỉ người tạo thấy danh sách này.
export function AdminEventBlock({ event }: { event: AdminPostEvent }) {
  const status = eventStatusLabel(event, new Date());
  return (
    <section aria-label="Sự kiện" className="rounded-xl border border-stone-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words text-sm font-semibold text-stone-900">{event.title}</h3>
        <Pill tone={status.tone}>{status.label}</Pill>
      </div>
      <dl className="mt-3 grid grid-cols-[5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
        <dt className="text-stone-600">Thời gian</dt>
        <dd className="text-stone-900">{eventWhen(event.startsAt, event.endsAt)}</dd>
        <dt className="text-stone-600">Địa điểm</dt>
        <dd className="break-words text-stone-900">{event.placeText}</dd>
        <dt className="text-stone-600">Tham gia</dt>
        <dd className="tabular-nums text-stone-900">{eventAttendanceText(event)}</dd>
        <dt className="text-stone-600">Đổi giờ</dt>
        <dd className="text-stone-900">
          {event.timeEditCount > 0
            ? `Đã đổi giờ ${event.timeEditCount} lần`
            : 'Chưa đổi giờ lần nào'}
        </dd>
      </dl>
      <AttendeeList attendees={event.attendees} total={event.attendeeTotal} />
    </section>
  );
}

// Sự kiện lớn: backend chỉ trả 100 người tham gia sớm nhất, ghi rõ đang hiện bao nhiêu / tổng.
function AttendeeList({
  attendees,
  total,
}: {
  attendees: AdminPostEvent['attendees'];
  total: number;
}) {
  const openUser = useAdminUserModal();
  if (attendees.length === 0) {
    return <p className="mt-3 text-sm text-stone-600">Chưa có ai tham gia.</p>;
  }
  return (
    <>
      <h4 className="mt-4 text-xs font-semibold uppercase tracking-wide text-stone-600">
        Người tham gia
        {total > attendees.length
          ? ` · ${attendees.length.toLocaleString('vi-VN')} người đầu / ${total.toLocaleString('vi-VN')}`
          : ''}
      </h4>
      <ul className="mt-1.5 flex max-h-64 flex-col overflow-y-auto">
        {attendees.map((attendee) => (
          <li key={attendee.id}>
            <button
              type="button"
              onClick={() => openUser(attendee.id)}
              className="flex w-full items-center gap-3 rounded-lg px-1.5 py-1.5 text-left hover:bg-stone-50"
            >
              <UserAvatar id={attendee.id} name={attendee.name} className="size-8 text-xs" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-stone-900">
                  {attendee.name}
                </span>
                <span className="block truncate text-xs tabular-nums text-stone-600">
                  {formatVnPhone(attendee.phoneNumber)} · tham gia{' '}
                  {formatDateTime(attendee.joinedAt)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
