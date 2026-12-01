'use client';

import * as React from 'react';

import { ContactDetail } from './_components/contact-detail';
import { ContactList } from './_components/contact-list';
import { ContactToolbar } from './_components/contact-toolbar';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, SkeletonBlock } from '@/components/admin-loading';
import { PaginationControls } from '@/components/pagination-controls';
import { useContactLeads } from '@/hooks/useContactLeads';
import { useClampPage } from '@/hooks/useUrlPage';
import type { ContactLead, ContactStatus } from '@/lib/contact-leads';

// H1 — Liên hệ từ web: hộp thư form Liên hệ trên web marketing. Danh sách bên trái, đọc + xử lý bên phải. Đánh dấu
// đã xử lý khi đang lọc "Chưa xử lý" thì liên hệ rời danh sách và khung phải tự chuyển sang liên hệ kế tiếp.
export default function ContactLeadsPage() {
  const inbox = useContactLeads();
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const visible = inbox.leads ?? [];
  const selected = visible.find((lead) => lead.id === selectedId) ?? visible[0] ?? null;
  const totalPages = Math.max(1, Math.ceil(inbox.total / inbox.pageSize));
  useClampPage(inbox.page, totalPages, inbox.leads !== null, inbox.setPage);

  return (
    <div className="flex flex-col gap-4">
      <ContactToolbar
        status={inbox.status}
        onStatus={inbox.setStatus}
        counts={inbox.counts}
        query={inbox.query}
        onQuery={inbox.setQuery}
        total={inbox.leads ? inbox.total : null}
        loading={inbox.leads === null && !inbox.error}
      />
      <AdminError message={inbox.error} />
      {inbox.leads === null && !inbox.error ? <AdminSkeleton /> : null}
      {inbox.leads ? (
        <Inbox
          visible={visible}
          selected={selected}
          onSelect={setSelectedId}
          pendingId={inbox.pendingId}
          onToggle={(lead) => void inbox.toggleHandled(lead)}
          emptyText={emptyText(inbox.counts?.all ?? 0, inbox.status, inbox.query)}
        />
      ) : null}
      <Pager inbox={inbox} totalPages={totalPages} />
    </div>
  );
}

function Pager({
  inbox,
  totalPages,
}: {
  inbox: ReturnType<typeof useContactLeads>;
  totalPages: number;
}) {
  if (inbox.total > inbox.pageSize) {
    return (
      <PaginationControls
        page={inbox.page}
        totalPages={totalPages}
        total={inbox.total}
        unit="liên hệ"
        loading={inbox.leads === null}
        onChange={inbox.setPage}
      />
    );
  }
  // Đang sang trang khác (chưa có tổng): giữ chỗ thanh phân trang — đang ở trang > 1 thì chắc chắn có nó.
  if (inbox.leads === null && !inbox.error && inbox.page > 1)
    return <SkeletonBlock label="" className="mt-3.5 block h-8 w-full" />;
  return null;
}

function Inbox({
  visible,
  selected,
  onSelect,
  pendingId,
  onToggle,
  emptyText,
}: {
  visible: ContactLead[];
  selected: ContactLead | null;
  onSelect: (id: string) => void;
  pendingId: string | null;
  onToggle: (lead: ContactLead) => void;
  emptyText: string;
}) {
  if (!selected) {
    return (
      <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center text-sm text-stone-600">
        {emptyText}
      </div>
    );
  }
  return (
    <div className="grid overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="max-h-[70vh] overflow-y-auto border-b border-stone-200 lg:max-h-[calc(100vh-15rem)] lg:border-b-0 lg:border-r">
        <ContactList leads={visible} selectedId={selected.id} onSelect={onSelect} />
      </div>
      <ContactDetail
        key={selected.id}
        lead={selected}
        pending={pendingId === selected.id}
        onToggle={() => onToggle(selected)}
      />
    </div>
  );
}

function emptyText(total: number, status: ContactStatus, query: string): string {
  if (total === 0) return 'Chưa có ai gửi liên hệ qua web.';
  if (query.trim()) return `Không có liên hệ nào khớp “${query.trim()}”.`;
  if (status === 'pending') return 'Đã xử lý hết liên hệ. Không còn gì phải làm.';
  if (status === 'handled') return 'Chưa có liên hệ nào được đánh dấu xử lý.';
  return 'Không có liên hệ nào.';
}
