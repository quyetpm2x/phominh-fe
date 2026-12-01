import * as React from 'react';

import { AdminApiError, adminFetch } from '@/lib/adminApi';

// Tin chỉ có ảnh/sticker thì content rỗng.
export interface RevealedMessageData {
  content: string;
  hasImage: boolean;
  sticker: string | null;
}

// Nội dung đã xem chỉ giữ trong state cục bộ của từng report, không cache lâu hay lưu localStorage
// để tránh lộ dữ liệu nhạy cảm.
export function useRevealMessage() {
  const [revealed, setRevealed] = React.useState<Record<string, RevealedMessageData>>({});
  const [error, setError] = React.useState<string | null>(null);
  const [pendingId, setPendingId] = React.useState<string | null>(null);

  async function reveal(reportId: string, reason: string) {
    setPendingId(reportId);
    setError(null);
    try {
      const data = await adminFetch<RevealedMessageData>(
        `/api/admin/reports/${reportId}/message-reveals`,
        { method: 'POST', body: JSON.stringify({ reason }) },
      );
      setRevealed((prev) => ({ ...prev, [reportId]: data }));
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : 'Không mở được nội dung');
    } finally {
      setPendingId(null);
    }
  }

  return { revealed, error, pendingId, reveal };
}
