export interface FreshFeedDay {
  /** Ngày giờ VN, YYYY-MM-DD. */
  day: string;
  /** null là ngày không ai mở app, khác 0%. */
  percent: number | null;
  hits: number;
  total: number;
}

export interface FreshFeedRate {
  days: number;
  percentage: number | null;
  sessionsWithNewPost: number;
  totalSessions: number;
  /** Kỳ liền trước, cùng độ dài; null khi kỳ trước không có lượt mở app. */
  previous: { percentage: number; totalSessions: number } | null;
  trend: FreshFeedDay[];
}
