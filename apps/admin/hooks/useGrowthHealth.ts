import { useProductBlock } from '@/app/(dashboard)/analytics/product/_components/use-product-block';
import type { GrowthUnit } from '@/lib/growth-health-format';

// Dữ liệu "Chỉ số tăng trưởng" G11 (backend growth-health). Mỗi khối 1 API; kỳ cuối (`current`) là kỳ đang chạy.

export interface CohortLine {
  key: string;
  size: number;
  users: (number | null)[];
  rates: (number | null)[];
}
export interface CohortData {
  unit: GrowthUnit;
  current: string;
  cohorts: CohortLine[];
}

export interface AccountingPeriod {
  key: string;
  active: number;
  newUsers: number;
  resurrected: number;
  retained: number;
  churned: number;
  quickRatio: number | null;
}
export interface AccountingData {
  unit: GrowthUnit;
  current: string;
  periods: AccountingPeriod[];
}

export interface SourceCounts {
  organic: number;
  collaborator: number;
  team: number;
}
export interface ContentSourceData {
  unit: GrowthUnit;
  current: string;
  periods: {
    key: string;
    posts: SourceCounts;
    comments: SourceCounts;
    organicShare: number | null;
  }[];
}

export interface LegalData {
  thresholds: { users: number; visits: number };
  window: { from: string; to: string; users: number; visits: number };
  status: 'ok' | 'near' | 'over';
  months: { key: string; users: number; visits: number }[];
}

export interface EngagementData {
  /** Cột i = số người mở app đúng i + 1 ngày trong 7 / 30 ngày gần nhất. */
  days7: number[];
  days30: number[];
}

export interface ActivationCohort {
  key: string;
  signups: number;
  eligible: number;
  viewedRate: number | null;
  interactedRate: number | null;
  activatedRate: number | null;
  medianHours: number | null;
}
export interface ActivationData {
  unit: GrowthUnit;
  cohorts: ActivationCohort[];
}

export interface CreatorsData {
  unit: GrowthUnit;
  current: string;
  periods: {
    key: string;
    active: number;
    creators: number;
    posters: number;
    creatorRate: number | null;
    posterRate: number | null;
  }[];
  concentration: {
    authors: number;
    total: number;
    top10Share: number | null;
    top1Share: number | null;
  };
}

export interface AreaDensityRow {
  id: string;
  name: string;
  radiusKm: number;
  residents: number;
  activeResidents: number;
  estimatedResidents: number | null;
  posts: number;
  postsPerDay: number;
  replied1hRate: number | null;
  medianReplyMinutes: number | null;
  penetration: number | null;
  activeShare: number | null;
}
export interface AreaDensityData {
  days: number;
  areas: AreaDensityRow[];
}

export interface RewardMonth {
  key: string;
  newUsers: number;
  activeUsers: number;
  referralSignups: number;
  qualifiedReferrals: number;
  inviters: number;
  rewards: number;
  operatingCost: number | null;
  totalCost: number;
  costPerNewUser: number | null;
  costPerActiveUser: number | null;
  referralShare: number | null;
  viralFactor: number | null;
  qualifiedRate: number | null;
  earnRetention: number | null;
  otherRetention: number | null;
  earnBase: number;
  otherBase: number;
}
export interface RewardsData {
  current: string;
  months: RewardMonth[];
}

type Endpoint =
  | 'cohorts'
  | 'accounting'
  | 'content-source'
  | 'legal'
  | 'engagement'
  | 'activation'
  | 'creators'
  | 'area-density'
  | 'rewards';

/** 1 khối G11; đổi tuần / tháng hay khu thì giữ số cũ (mờ) tới khi có số mới. */
export function useGrowthBlock<T>(endpoint: Endpoint, params: Record<string, string> = {}) {
  const query = new URLSearchParams(params).toString();
  return useProductBlock<T>(`/api/admin/growth-health/${endpoint}${query ? `?${query}` : ''}`);
}
