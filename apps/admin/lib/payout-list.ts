// Cập nhật danh sách rút tiền / tài khoản ngân hàng TẠI CHỖ sau khi admin thao tác — không tải lại cả danh sách.

export type PayoutStatus = 'pending' | 'processing' | 'success' | 'failed';

export const PAYOUT_STATUSES: readonly PayoutStatus[] = [
  'pending',
  'processing',
  'success',
  'failed',
];

export type PayoutSource = 'leaderboard' | 'referral';

/** Bộ lọc hàng đợi rút tiền: trạng thái chi hộ, nguồn tiền, ô tìm (tên / SĐT / chủ tài khoản / mã giao dịch). */
export interface PayoutFilters {
  status?: PayoutStatus;
  source?: PayoutSource;
  search?: string;
}

/** 1 trang hàng đợi rút tiền theo bộ lọc (bỏ tham số rỗng; trang 1 không ghi). */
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

/** Lịch sử rút của 1 người (tab "Rút tiền" trong hồ sơ). */
export const userPayoutsPath = (userId: string) => `/api/admin/users/${userId}/payouts`;

/**
 * Mọi danh sách rút tiền đã cache (mọi bộ lọc, mọi trang, lịch sử từng người) — trừ danh sách đang xem: trạng thái 1 yêu
 * cầu vừa đổi nên chúng đã cũ.
 */
export function isStalePayoutList(path: string, current: string): boolean {
  if (path === current) return false;
  return (
    path === '/api/admin/payouts' ||
    path.startsWith('/api/admin/payouts?') ||
    /^\/api\/admin\/users\/[^/]+\/payouts$/.test(path)
  );
}

/**
 * Yêu cầu vừa duyệt & chi (server trả trạng thái mới): cập nhật dòng đó; nếu không còn khớp bộ lọc đang xem (vd đang ở
 * "Chờ duyệt" mà giờ là "Đang xử lý") thì bỏ khỏi danh sách.
 */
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

/** "Cập nhật lúc 14:05" (giờ Việt Nam); khác ngày hôm nay thì kèm ngày. */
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
  /** Đã nhận thành công. */
  paid: { count: number; amount: number };
  /** Chờ duyệt + đang xử lý. */
  open: { count: number; amount: number };
  failed: { count: number; amount: number };
  firstSuccessAt: string | null;
}

/** Tóm tắt lịch sử rút tiền của 1 người — để admin soát nhanh trước khi duyệt chi. */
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
