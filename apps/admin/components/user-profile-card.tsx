import Image from 'next/image';

import { FactList } from '@/components/fact-list';
import { Pill } from '@/components/pill';
import { UserActivityCard } from '@/components/user-activity-card';
import { UserAvatar } from '@/components/users/user-list-row';
import type { AdminUserDetail } from '@/hooks/useAdminUsers';
import { formatVnPhone } from '@/lib/user-list-format';

const STATUS = {
  active: { label: 'Hoạt động', tone: 'ok' },
  restricted: { label: 'Hạn chế', tone: 'warn' },
  banned: { label: 'Đã khoá', tone: 'bad' },
} as const;

const onOff = (value: boolean) => (value ? 'Đang bật' : 'Đang tắt');
const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

/** Đầu modal: ảnh, tên, trạng thái, huy hiệu, SĐT và ngày tham gia — đủ để nhận ra đúng người trước khi đọc tiếp. */
export function UserProfileHeader({
  detail,
  titleId,
}: {
  detail: AdminUserDetail;
  titleId: string;
}) {
  const status = STATUS[detail.accountStatus];
  return (
    <div className="flex items-center gap-4">
      {detail.avatarUrl ? (
        <Image
          src={detail.avatarUrl}
          width={56}
          height={56}
          unoptimized
          alt=""
          className="size-14 flex-none rounded-full object-cover"
        />
      ) : (
        <UserAvatar id={detail.id} name={detail.name} className="size-14 text-xl" />
      )}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 id={titleId} className="truncate text-xl font-semibold text-stone-900">
            {detail.name}
          </h2>
          <Pill tone={status.tone}>{status.label}</Pill>
        </div>
        <p className="mt-1 flex flex-wrap gap-x-2 text-sm text-stone-600">
          <span>{detail.trustBadgeLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums text-stone-900">{formatVnPhone(detail.phoneNumber)}</span>
          <span aria-hidden="true">·</span>
          <span>
            Tham gia{' '}
            {new Date(detail.createdAt).toLocaleDateString('vi-VN', {
              timeZone: 'Asia/Ho_Chi_Minh',
            })}
          </span>
        </p>
      </div>
    </div>
  );
}

// Thân hồ sơ: cảnh báo (hạn chế / khoá / xin xoá) lên đầu; dải số liệu; thông tin + hoạt động 30 ngày cạnh nhau.
export function UserProfileCard({ detail }: { detail: AdminUserDetail }) {
  return (
    <section className="mb-8 flex flex-col gap-5">
      <ProfileAlerts detail={detail} />
      <dl className="grid grid-cols-2 divide-stone-200 overflow-hidden rounded-xl border border-stone-200 sm:grid-cols-4 sm:divide-x">
        <Stat label="Người tin tưởng" value={detail.trusters} />
        <Stat label="Bài đang hiện" value={detail.postCount} />
        <Stat label="Bình luận" value={detail.commentCount} />
        <Stat
          label="Report nhận / gửi"
          value={`${detail.reportsReceivedCount} / ${detail.reportsSentCount}`}
          warn={detail.reportsReceivedCount > 0}
        />
      </dl>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <FactList
          title="Thông tin"
          rows={[
            ['Tên thật', detail.realName ?? '—'],
            ['Biệt danh', detail.nickname ?? '—'],
            ['Giới thiệu', detail.bio ?? '—'],
            ['Cộng tác viên', detail.isCollaborator ? 'Có' : 'Không'],
            ['Thưởng bài viết', onOff(detail.earnViaPostsEnabled)],
            ['Thưởng giới thiệu', onOff(detail.affiliateEnabled)],
          ]}
        />
        <UserActivityCard userId={detail.id} />
      </div>
    </section>
  );
}

function ProfileAlerts({ detail }: { detail: AdminUserDetail }) {
  const alerts: { tone: 'warn' | 'bad'; text: string; reason?: string | null }[] = [];
  if (detail.accountStatus === 'banned')
    alerts.push({ tone: 'bad', text: 'Tài khoản đang bị khoá.', reason: detail.statusReason });
  if (detail.accountStatus === 'restricted')
    alerts.push({
      tone: 'warn',
      text: detail.restrictedUntil
        ? `Đang hạn chế đến ${dateTime(detail.restrictedUntil)}.`
        : 'Đang bị hạn chế.',
      reason: detail.statusReason,
    });
  if (detail.deletionRequestedAt)
    alerts.push({
      tone: 'warn',
      text: `Đã yêu cầu xoá tài khoản lúc ${dateTime(detail.deletionRequestedAt)}.`,
    });
  if (!alerts.length) return null;
  return (
    <div className="flex flex-col gap-2">
      {alerts.map((alert) => (
        <p
          key={alert.text}
          className={
            alert.tone === 'bad'
              ? 'border-admin-red/30 bg-admin-red/5 text-admin-red-text rounded-lg border px-4 py-2.5 text-sm'
              : 'border-admin-amber/40 bg-admin-amber/10 rounded-lg border px-4 py-2.5 text-sm text-stone-900'
          }
        >
          <span className="font-semibold">{alert.text}</span>
          {alert.reason ? ` Lý do: ${alert.reason}` : null}
        </p>
      ))}
    </div>
  );
}

function Stat({ label, value, warn }: { label: string; value: number | string; warn?: boolean }) {
  return (
    <div className="border-stone-200 px-4 py-3 [&:nth-child(-n+2)]:border-b sm:[&:nth-child(-n+2)]:border-b-0">
      <dt className="text-xs text-stone-600">{label}</dt>
      <dd
        className={`mt-1 text-xl font-semibold tabular-nums ${warn ? 'text-admin-red-text' : 'text-stone-900'}`}
      >
        {typeof value === 'number' ? value.toLocaleString('vi-VN') : value}
      </dd>
    </div>
  );
}
