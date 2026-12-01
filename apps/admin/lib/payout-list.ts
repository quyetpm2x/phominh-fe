// Cập nhật tại chỗ sau thao tác của admin thay vì tải lại cả danh sách.

export type PayoutStatus = 'pending' | 'processing' | 'success' | 'failed';

export const PAYOUT_STATUSES: readonly PayoutStatus[] = [
  'pending',
  'processing',
  'success',
  'failed',
];

export type PayoutSource = 'leaderboard' | 'referral';

export interface PayoutFilters {
  status?: PayoutStatus;
  source?: PayoutSource;
  search?: string;
}

export function payoutsPath(filters: PayoutFilters, page = 1): string {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.source) params.set('source', filters.source);
  const search = filters.search?.trim();
  if (search) params.set('search', search);
  if (page > 1) params.set('page', String(page));
  const text = params.toString();
  return `/api/admin/payouts${text ? `?${text}` : ''}`;
}

export const userPayoutsPath = (userId: string) => `/api/admin/users/${userId}/payouts`;

/** Mọi danh sách rút tiền đã cache, trừ danh sách đang xem, đều cũ sau khi 1 yêu cầu đổi trạng thái. */
export function isStalePayoutList(path: string, current: string): boolean {
  if (path === current) return false;
  return (
    path === '/api/admin/payouts' ||
    path.startsWith('/api/admin/payouts?') ||
    /^\/api\/admin\/users\/[^/]+\/payouts$/.test(path)
  );
}

/** Yêu cầu không còn khớp bộ lọc đang xem thì bỏ khỏi danh sách. */
export function applyProcessedPayout<
  T extends { id: string; status: PayoutStatus; providerTransactionId: string | null },
>(
  list: readonly T[],
  filter: PayoutStatus | undefined,
  updated: { id: string; status: PayoutStatus; providerTransactionId?: string | null },
): T[] {
  return list.flatMap((item) => {
    if (item.id !== updated.id) return [item];
    if (filter && updated.status !== filter) return [];
    return [
      {
        ...item,
        status: updated.status,
        providerTransactionId: updated.providerTransactionId ?? item.providerTransactionId,
      },
    ];
  });
}

export function withoutId<T extends { id: string }>(list: readonly T[], id: string): T[] {
  return list.filter((item) => item.id !== id);
}

export function fetchedAtLabel(fetchedAt: number, now: Date = new Date()): string {
  const zone = { timeZone: 'Asia/Ho_Chi_Minh' } as const;
  const time = new Date(fetchedAt).toLocaleTimeString('vi-VN', {
    ...zone,
    hour: '2-digit',
    minute: '2-digit',
  });
  const day = (value: Date | number) => new Date(value).toLocaleDateString('vi-VN', zone);
  return day(fetchedAt) === day(now)
    ? `Cập nhật lúc ${time}`
    : `Cập nhật lúc ${time} ${day(fetchedAt)}`;
}

export const PAYOUT_STATUS_LABEL: Record<PayoutStatus, string> = {
  pending: 'Chờ duyệt',
  processing: 'Đang xử lý',
  success: 'Thành công',
  failed: 'Thất bại',
};

export const PAYOUT_SOURCE_LABEL: Record<PayoutSource, string> = {
  leaderboard: 'Xếp hạng thưởng',
  referral: 'Giới thiệu',
};

export interface PayoutSummary {
  paid: { count: number; amount: number };
  /** Chờ duyệt và đang xử lý. */
  open: { count: number; amount: number };
  failed: { count: number; amount: number };
  firstSuccessAt: string | null;
}

export function summarizePayouts(
  list: readonly { status: PayoutStatus; amount: number; createdAt: string }[],
): PayoutSummary {
  const empty = () => ({ count: 0, amount: 0 });
  const summary: PayoutSummary = {
    paid: empty(),
    open: empty(),
    failed: empty(),
    firstSuccessAt: null,
  };
  for (const item of list) {
    const bucket =
      item.status === 'success'
        ? summary.paid
        : item.status === 'failed'
          ? summary.failed
          : summary.open;
    bucket.count += 1;
    bucket.amount += item.amount;
    if (
      item.status === 'success' &&
      (!summary.firstSuccessAt || item.createdAt < summary.firstSuccessAt)
    )
      summary.firstSuccessAt = item.createdAt;
  }
  return summary;
}
