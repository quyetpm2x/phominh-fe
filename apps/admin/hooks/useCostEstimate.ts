import { useAdminResource } from '@/hooks/useAdminResource';

/** Chi phí thật admin nhập từ hoá đơn; backend tính sẵn tổng và chia đầu người. */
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

// Backend chặn 403 nếu không phải Owner; lỗi hiện qua `error` nên FE không cần tự kiểm tra.
export function useCostEstimate() {
  const { data, error, reload } = useAdminResource<CostEstimateReport>(
    '/api/admin/analytics/cost-estimate',
  );
  return { report: data, error, reload: () => void reload() };
}
