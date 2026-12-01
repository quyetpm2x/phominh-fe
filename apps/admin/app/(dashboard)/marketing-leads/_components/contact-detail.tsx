import * as React from 'react';

import { LoadingButton } from '@/components/admin-loading';
import { Pill } from '@/components/pill';
import { contactChannel, type ContactLead } from '@/lib/contact-leads';

const CHANNEL_LABEL = { email: 'Email', phone: 'Số điện thoại', link: 'Liên kết', text: 'Liên hệ' };

const fullTime = (iso: string) =>
  new Date(iso).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

// Cột phải: đọc trọn tin nhắn, bấm để gọi / gửi mail / mở link, sao chép kênh liên hệ, đánh dấu đã xử lý.
export function ContactDetail({
  lead,
  pending,
  onToggle,
}: {
  lead: ContactLead;
  pending: boolean;
  onToggle: () => void;
}) {
  return (
    <article aria-label={`Liên hệ của ${lead.name || 'khách'}`} className="flex h-full flex-col">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 px-6 py-5">
        <div className="min-w-0">
          <h2 className="break-words text-lg font-semibold text-stone-900">
            {lead.name || 'Không để tên'}
          </h2>
          <p className="mt-0.5 text-xs text-stone-600">Gửi lúc {fullTime(lead.createdAt)}</p>
        </div>
        {lead.handledAt ? <Pill tone="ok">Đã xử lý</Pill> : <Pill tone="warn">Chưa xử lý</Pill>}
      </header>
      <ContactChannelRow contact={lead.contact} />
      <div className="flex-1 px-6 py-5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">Nội dung</h3>
        <p className="mt-2 max-w-prose whitespace-pre-wrap break-words text-[15px] leading-relaxed text-stone-800">
          {lead.message || 'Không có nội dung.'}
        </p>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-stone-50 px-6 py-4">
        <p className="text-xs text-stone-600">
          {lead.handledAt
            ? `Đánh dấu xử lý lúc ${fullTime(lead.handledAt)}`
            : 'Liên hệ lại với khách rồi đánh dấu để người khác không xử lý trùng.'}
        </p>
        <LoadingButton
          loading={pending}
          type="button"
          disabled={pending}
          onClick={onToggle}
          className={
            lead.handledAt
              ? 'rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50'
              : 'bg-primary rounded-lg px-3.5 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50'
          }
        >
          {lead.handledAt ? 'Chuyển lại chưa xử lý' : 'Đánh dấu đã xử lý'}
        </LoadingButton>
      </footer>
    </article>
  );
}

function ContactChannelRow({ contact }: { contact: string }) {
  const [copied, setCopied] = React.useState(false);
  const { channel, href } = contactChannel(contact);
  const copy = () => {
    void navigator.clipboard
      ?.writeText(contact)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => undefined);
  };
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-stone-100 px-6 py-3.5 text-sm">
      <span className="w-28 shrink-0 text-stone-500">{CHANNEL_LABEL[channel]}</span>
      {href ? (
        <a
          href={href}
          target={channel === 'link' ? '_blank' : undefined}
          rel={channel === 'link' ? 'noopener noreferrer' : undefined}
          className="text-primary min-w-0 break-all font-medium underline-offset-2 hover:underline"
        >
          {contact}
        </a>
      ) : (
        <span className="min-w-0 break-all font-medium text-stone-900">
          {contact || 'Không để cách liên hệ'}
        </span>
      )}
      {contact ? (
        <button
          type="button"
          onClick={copy}
          className="ml-auto rounded-md border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-50"
        >
          <span aria-live="polite">{copied ? 'Đã chép' : 'Sao chép'}</span>
        </button>
      ) : null}
    </div>
  );
}
