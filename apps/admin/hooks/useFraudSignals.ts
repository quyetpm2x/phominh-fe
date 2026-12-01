import * as React from 'react';

import { useAdminErrorText, useAdminResource } from '@/hooks/useAdminResource';
import { adminFetch } from '@/lib/adminApi';
import type { FraudSignalType } from '@/lib/fraud-signal-rules';

/** Tài khoản liên quan, kèm thông tin đủ nhận ra mà chưa cần mở hồ sơ. */
export interface FraudSignalUser {
  id: string;
  name: string;
  phoneNumber: string | null;
  createdAt: string | null;
  accountStatus: 'active' | 'restricted' | 'banned' | null;
  trusters: number;
  /** Đã bị xoá hẳn sau khi tín hiệu ghi nhận. */
  deleted: boolean;
}

export interface FraudSignal {
  type: FraudSignalType;
  summary: string;
  detail: string;
  relatedUsers: FraudSignalUser[];
  detectedAt: string;
}

const PATH = '/api/admin/moderation/fraud-signals';

// Tín hiệu gian lận tổng hợp (tai-lieu-chuc-nang.md #94) — cờ tham khảo, không tự động khoá ai. Server giữ kết quả các bộ
// dò 10 phút (computedAt = lúc chạy); "Làm mới" bắt server chạy lại ngay rồi tải bản mới.
export function useFraudSignals() {
  const errorText = useAdminErrorText();
  const { data, reload, ...state } = useAdminResource<{
    signals: FraudSignal[];
    computedAt: string;
  }>(PATH);
  const [recomputing, setRecomputing] = React.useState(false);
  const [refreshError, setRefreshError] = React.useState<string | null>(null);
  const refresh = React.useCallback(async () => {
    setRecomputing(true);
    setRefreshError(null);
    try {
      await adminFetch(`${PATH}?refresh=1`);
      await reload();
    } catch (err) {
      setRefreshError(errorText(err));
    } finally {
      setRecomputing(false);
    }
  }, [reload, errorText]);
  return {
    signals: data?.signals ?? null,
    computedAt: data?.computedAt ?? null,
    ...state,
    error: state.error ?? refreshError,
    refresh,
    recomputing,
  };
}
