'use client';

import { ActualCosts } from '../_components/cost/actual-costs';
import { EstimatePanel } from '../_components/cost/estimate-panel';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton } from '@/components/admin-loading';
import { useCostEstimate } from '@/hooks/useCostEstimate';

// Chi phí vận hành — G8 (tai-lieu-chuc-nang.md #110, bussiness §9.7). CHỈ Owner xem được — backend tự chặn 403 cho
// admin thường (OwnerOnlyGuard). Phần trên là ƯỚC LƯỢNG (số lượng đếm được × đơn giá cấu hình); phần dưới là chi phí
// thực admin nhập theo hoá đơn.
export function AnalyticsG8() {
  const { report, error, reload } = useCostEstimate();
  return (
    <>
      <div className="mt-4 flex flex-col gap-4">
        <AdminError message={error} className="rounded-lg px-4 py-3 text-sm" />
        {report ? <EstimatePanel report={report} /> : error ? null : <AdminSkeleton />}
        {report ? <ActualCosts rows={report.actualCosts} onSaved={reload} /> : null}
        {!report && !error ? <AdminSkeleton rows={3} /> : null}
      </div>
    </>
  );
}
