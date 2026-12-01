import { cn } from '@pho-minh/ui';

import type { ContactLead } from '@/lib/contact-leads';
import { relativeTime } from '@/lib/relative-time';

// Cột trái: danh sách liên hệ như hộp thư — chấm đỏ rượu = chưa xử lý, tên đậm, xem trước 2 dòng nội dung.
export function ContactList({
  leads,
  selectedId,
  onSelect,
}: {
  leads: ContactLead[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <ul className="divide-y divide-stone-100" aria-label="Danh sách liên hệ">
      {leads.map((lead) => {
        const selected = lead.id === selectedId;
        return (
          <li key={lead.id}>
            <button
              type="button"
              aria-current={selected ? 'true' : undefined}
              onClick={() => onSelect(lead.id)}
              className={cn(
                'flex w-full gap-3 px-4 py-3.5 text-left transition-colors',
                selected ? 'bg-primary-soft-100/70' : 'hover:bg-stone-50',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                  lead.handledAt ? 'bg-transparent' : 'bg-primary',
                )}
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span
                    className={cn(
                      'truncate text-sm text-stone-900',
                      !lead.handledAt && 'font-semibold',
                    )}
                  >
                    {lead.name || 'Không để tên'}
                  </span>
                  <span className="shrink-0 text-xs text-stone-500">
                    {relativeTime(lead.createdAt)}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-xs text-stone-600">
                  {lead.contact || 'Không để cách liên hệ'}
                </span>
                <span className="mt-1 line-clamp-2 text-sm leading-snug text-stone-700">
                  {lead.message}
                </span>
                <span className="sr-only">{lead.handledAt ? 'Đã xử lý' : 'Chưa xử lý'}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
