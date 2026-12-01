import * as React from 'react';

import { useAdminErrorText } from './useAdminResource';
import { useLatestRequest } from './useLatestRequest';

import { adminFetch } from '@/lib/adminApi';
import type { LegalStatus } from '@/lib/legal-doc-format';

export type LegalDocType = 'terms' | 'privacy';

// Khớp LegalDocumentView ở backend (legal-document-view.ts).
export interface LegalDocumentItem {
  id: string;
  docType: LegalDocType;
  version: string;
  content: string;
  changeNote: string | null;
  status: LegalStatus;
  isCurrent: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  scheduledPublishAt: string | null;
  supersededAt: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  publishedBy: string | null;
}

export interface LegalDraftInput {
  version: string;
  content: string;
  changeNote: string;
}

const BASE = '/api/admin/legal-documents';

// Quản lý điều khoản/chính sách (tai-lieu-chuc-nang.md #103) — phát hành ở đây là nguồn THẬT cho
// AccountLifecycleService.acceptTerms/getTermsStatus (mobile onboarding, mục 67). Mỗi thao tác xong thì tải lại danh
// sách để trạng thái/mốc thời gian luôn đúng theo server. `pending` = khoá của thao tác đang chạy.
export function useLegalDocuments(docType: LegalDocType) {
  const errorText = useAdminErrorText();
  const [items, setItems] = React.useState<LegalDocumentItem[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<string | null>(null);

  const begin = useLatestRequest();
  const load = React.useCallback(async () => {
    const current = begin();
    setError(null);
    try {
      const data = await adminFetch<LegalDocumentItem[]>(`${BASE}?docType=${docType}`);
      if (current()) setItems(data);
    } catch (err) {
      if (current()) setError(errorText(err));
    }
  }, [begin, docType, errorText]);

  React.useEffect(() => {
    setItems(null);
    void load();
  }, [load]);

  /** Chạy 1 thao tác ghi; trả kết quả server, hoặc null nếu lỗi (lỗi hiện ở `error`). */
  async function mutate<T>(key: string, path: string, init: RequestInit): Promise<T | null> {
    setPending(key);
    setError(null);
    try {
      const result = await adminFetch<T>(path, init);
      await load();
      return result ?? (true as T);
    } catch (err) {
      setError(errorText(err));
      return null;
    } finally {
      setPending(null);
    }
  }

  const json = (method: string, body: unknown): RequestInit => ({
    method,
    body: JSON.stringify(body),
  });

  return {
    items,
    error,
    pending,
    create: (input: LegalDraftInput) =>
      mutate<{ id: string }>('create', BASE, json('POST', { docType, ...input })),
    update: (id: string, input: LegalDraftInput) =>
      mutate(`update:${id}`, `${BASE}/${id}`, json('PATCH', input)),
    // Hẹn giờ = PUT publication có publishAt; huỷ hẹn (at = null) = DELETE publication.
    schedule: (id: string, at: string | null) =>
      mutate(
        `schedule:${id}`,
        `${BASE}/${id}/publication`,
        at === null ? { method: 'DELETE' } : json('PUT', { publishAt: at }),
      ),
    publish: (id: string) => mutate(`publish:${id}`, `${BASE}/${id}/publication`, json('PUT', {})),
    remove: (id: string) => mutate(`remove:${id}`, `${BASE}/${id}`, { method: 'DELETE' }),
  };
}
