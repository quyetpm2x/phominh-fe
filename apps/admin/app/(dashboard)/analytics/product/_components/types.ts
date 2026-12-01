// Dữ liệu từng khối G10 (mỗi khối 1 API riêng, kỳ riêng — backend analytics.controller product/*).

import type { DailyCount } from '@/lib/count-chart';

export type Period = 7 | 30 | 90;
export const PERIODS: readonly Period[] = [7, 30, 90];

export interface ActiveUsers {
  dau: number;
  wau: number;
  mau: number;
  stickinessPercent: number;
  daily: { activeUsers: DailyCount[] };
}

export interface TrustStats {
  votes: number;
  revoked: number;
  revokeRatePercent: number;
  levels: { level: number; label: string; users: number }[];
  daily: { trustVotes: DailyCount[]; trustRevoked: DailyCount[] };
}

export interface TopVotedUser {
  userId: string;
  name: string | null;
  phoneNumber: string;
  votes: number;
}

export interface RewardStats {
  paid: number;
  awaiting: number;
  failed: number;
  daily: { payoutRequested: DailyCount[]; payoutPaid: DailyCount[] };
}

export interface ContentStats {
  posts: number;
  comments: number;
  anonymousPostPercent: number;
  anonymousCommentPercent: number;
  mentions: number;
  daily: { posts: DailyCount[]; comments: DailyCount[] };
}

export interface SocialStats {
  acquaintancesPerUser: number;
  conversations: number;
  messages: number;
  requestAcceptPercent: number;
  avgHoursToAccept: number | null;
  conversationsAtLimit: number;
  daily: { messages: DailyCount[]; conversations: DailyCount[] };
}

export const num = (value: number) => value.toLocaleString('vi-VN');

export { productPath } from '@/lib/product-metrics';
