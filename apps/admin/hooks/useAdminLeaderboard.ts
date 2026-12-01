import { useAdminResource } from './useAdminResource';

import { useProductBlock } from '@/app/(dashboard)/analytics/product/_components/use-product-block';

export interface LeaderboardRow {
  /** null = tài khoản đã xoá hẳn (kỳ đã chốt vẫn giữ hạng/thưởng, ẩn danh). */
  userId: string | null;
  name: string;
  avatarUrl: string | null;
  rank: number;
  score: number; // số người tin tưởng tăng ròng trong kỳ
  /** Đã chốt: số tiền đã phát; bảng sống: thưởng nếu chốt ngay lúc này. null = không có thưởng. */
  reward: number | null;
}

export interface LiveLeaderboard {
  period: string;
  closesAt: string;
  rankedCount: number;
  activeUserCount: number;
  activationUsers: number;
  rewardsActivated: boolean;
  /** Trang hiện tại sau khi tìm / lọc (backend làm); `total` = số người khớp, `rankedCount` = mọi người có hạng. */
  items: (Omit<LeaderboardRow, 'reward' | 'userId'> & {
    userId: string;
    expectedReward: number | null;
  })[];
  total: number;
  page: number;
  pageSize: number;
}

export interface LeaderboardPeriod {
  period: string;
  users: number;
  totalReward: number;
  finalizedAt: string;
}

type SnapshotEntry = Omit<LeaderboardRow, 'reward'> & { rewardAmount: number | null };
type PageOf<T> = { items: T[]; total: number; page: number; pageSize: number };

const BASE = '/api/admin/leaderboard-snapshots';

// Bảng xếp hạng thưởng (I2, tai-lieu-chuc-nang.md #116). Bảng sống tháng đang chạy dùng cùng phép xếp hạng với app và
// cron chốt; kỳ đã chốt đọc từ LeaderboardSnapshot — dữ liệu giống hệt app hiện ở tab "Tháng trước".
/** 1 trang đã đổi sang dạng hàng của bảng, kèm tổng để phân trang. */
export interface LeaderboardPage {
  rows: LeaderboardRow[];
  total: number;
  page: number;
  pageSize: number;
}

/** Bảng sống, 1 trang theo bộ lọc. Đổi trang / bộ lọc thì giữ số cũ (mờ) tới khi có số mới. */
export function useLiveLeaderboard(query: string) {
  return useProductBlock<LiveLeaderboard>(`${BASE}/live${query ? `?${query}` : ''}`);
}

export function useLeaderboardPeriods() {
  return useAdminResource<LeaderboardPeriod[]>(`${BASE}/periods`);
}

export function useFinalizedLeaderboard(period: string, query: string) {
  const state = useProductBlock<PageOf<SnapshotEntry>>(
    `${BASE}?period=${encodeURIComponent(period)}${query ? `&${query}` : ''}`,
  );
  const data: LeaderboardPage | null = state.data
    ? {
        ...state.data,
        rows: state.data.items.map(({ rewardAmount, ...row }) => ({
          ...row,
          reward: rewardAmount,
        })),
      }
    : null;
  return { ...state, data };
}
