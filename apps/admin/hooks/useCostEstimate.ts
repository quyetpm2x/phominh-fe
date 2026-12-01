import { useAdminResource } from '@/hooks/useAdminResource';

/** 1 tháng chi phí thật admin nhập từ hoá đơn (cấu hình monthlyActualCosts), backend tính sẵn tổng và chia đầu người. */
export interface ActualCostRow {
  month: string;
  sms: number;
  storage: number;
  maps: number;
  total: number;
  activeUsers: number;
  costPerActiveUser: number | null;
}

export interface CostEstimateReport {
  windowDays: number;
  smsCostVnd: number;
  smsCount: number;
  storageCostVndPerMonth: number;
  imageCount: number;
  visionApiCostVnd: number;
  totalCostVnd: number;
  activeUsers: number;
  costPerActiveUserVnd: number | null;
  isEstimate: true;
  actualCosts: ActualCostRow[];
}

// Chi phí vận hành G8 (tai-lieu-chuc-nang.md #110) — backend tự chặn 403 nếu không phải Owner
// (OwnerOnlyGuard), lỗi đó hiện thẳng qua `error` bên dưới, không cần tự kiểm tra isOwner ở FE.
export function useCostEstimate() {
  const { data, error, reload } = useAdminResource<CostEstimateReport>(
    '/api/admin/analytics/cost-estimate',
  );
  return { report: data, error, reload: () => void reload() };
}
