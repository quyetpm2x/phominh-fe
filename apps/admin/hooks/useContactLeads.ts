import * as React from 'react';

import { useAdminErrorText, useAdminResource } from './useAdminResource';

import { useUrlPage } from '@/hooks/useUrlPage';
import { adminFetch } from '@/lib/adminApi';
import {
  toContactLead,
  type ContactCounts,
  type ContactLead,
  type ContactStatus,
} from '@/lib/contact-leads';

interface LeadRow {
  id: string;
  payload: Record<string, unknown> | null;
  createdAt: string;
  handledAt: string | null;
}

interface LeadPage {
  items: LeadRow[];
  total: number;
  page: number;
  pageSize: number;
  counts: ContactCounts;
}

function leadsPath(status: ContactStatus, q: string, page: number): string {
  const params = new URLSearchParams({ status });
  if (q.trim()) params.set('q', q.trim());
  if (page > 1) params.set('page', String(page));
  return `/api/admin/marketing-leads?${params}`;
}

// Hộp thư H1: lọc trạng thái + tìm chữ (không dấu) ở server, phân trang số 30 liên hệ (?page= trên URL); đổi lọc → trang 1.
// Đánh dấu đã xử lý xong thì tải lại trang hiện tại để số đếm + danh sách (đang lọc "chưa xử lý") khớp server.
export function useContactLeads() {
  const errorText = useAdminErrorText();
  const [page, setPage] = useUrlPage();
  const [status, setStatus] = React.useState<ContactStatus>('pending');
  const [query, setQuery] = React.useState('');
  // Ô tìm (SearchInput) đã tự đợi ngừng gõ mới báo giá trị → gọi server luôn.
  const { data, error, reload } = useAdminResource<LeadPage>(leadsPath(status, query, page));
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [pendingId, setPendingId] = React.useState<string | null>(null);

  const toggleHandled = React.useCallback(
    async (lead: ContactLead) => {
      setPendingId(lead.id);
      setActionError(null);
      try {
        await adminFetch(`/api/admin/marketing-leads/${lead.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ handled: !lead.handledAt }),
        });
        await reload();
      } catch (err) {
        setActionError(errorText(err));
      } finally {
        setPendingId(null);
      }
    },
    [errorText, reload],
  );
  const withReset =
    <A extends unknown[]>(fn: (...args: A) => void) =>
    (...args: A) => {
      if (page !== 1) setPage(1);
      fn(...args);
    };

  return {
    leads: data ? data.items.map(toContactLead) : null,
    total: data?.total ?? 0,
    pageSize: data?.pageSize ?? 30,
    counts: data?.counts ?? null,
    page,
    setPage,
    status,
    setStatus: withReset(setStatus),
    query,
    setQuery: withReset(setQuery),
    error: error ?? actionError,
    pendingId,
    toggleHandled,
  };
}
