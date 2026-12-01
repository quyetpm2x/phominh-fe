'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { AnalyticsFilters } from '../_components/analytics-chrome';

import { AccountingPanel } from './_components/accounting-panel';
import { ActivationPanel } from './_components/activation-panel';
import { AreaDensityPanel } from './_components/area-density-panel';
import { Chapter } from './_components/chapter';
import { CohortPanel } from './_components/cohort-panel';
import { ContentSourcePanel } from './_components/content-source-panel';
import { CreatorsPanel } from './_components/creators-panel';
import { EngagementPanel } from './_components/engagement-panel';
import { GrowthToolbar } from './_components/growth-toolbar';
import { LegalAlert, LegalPanel } from './_components/legal-panel';
import { RewardsPanel } from './_components/rewards-panel';
import { SummaryStrip } from './_components/summary-strip';
import { UnitSwitch } from './_components/unit-switch';

import { useAnalyticsFilters } from '@/hooks/useAnalyticsFilters';
import type { GrowthUnit } from '@/lib/growth-health-format';

export default function AnalyticsGrowthPage() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { areaId } = useAnalyticsFilters();
  const unit: GrowthUnit = params.get('unit') === 'month' ? 'month' : 'week';
  const setUnit = (next: GrowthUnit) => {
    const query = new URLSearchParams(params.toString());
    if (next === 'week') query.delete('unit');
    else query.set('unit', next);
    router.replace(`${pathname}?${query.toString()}`, { scroll: false });
  };
  const filter = { unit, ...(areaId ? { areaId } : {}) };
  return (
    <div className="flex flex-col gap-6">
      <GrowthToolbar>
        <UnitSwitch value={unit} onChange={setUnit} />
        <AnalyticsFilters area />
        <span className="text-xs text-stone-600">
          Không tính cộng tác viên · giờ VN · kỳ cuối chưa trọn
        </span>
      </GrowthToolbar>
      <LegalAlert />
      <SummaryStrip filter={filter} />
      <Chapter id="tang-truong">
        <AccountingPanel filter={filter} />
        <CohortPanel filter={filter} />
        <ActivationPanel filter={filter} />
      </Chapter>
      <Chapter id="gan-bo">
        <div className="grid gap-4 xl:grid-cols-2">
          <EngagementPanel filter={filter} />
          <CreatorsPanel filter={filter} />
        </div>
        <ContentSourcePanel filter={filter} />
        <AreaDensityPanel />
      </Chapter>
      <Chapter id="chi-phi">
        <RewardsPanel />
      </Chapter>
      <Chapter id="tuan-thu">
        <LegalPanel />
      </Chapter>
    </div>
  );
}
