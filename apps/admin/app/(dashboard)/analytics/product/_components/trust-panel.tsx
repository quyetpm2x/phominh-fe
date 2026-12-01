'use client';

import * as React from 'react';

import { MetricGrid } from '../../_components/metric-grid';
import { ReportPanel } from '../../_components/report-panel';

import { BadgeLevels } from './badge-levels';
import { BlockBody } from './block-body';
import { PeriodPicker, dayOptions } from './period-picker';
import { SeriesChart } from './series-chart';
import { TopVoted } from './top-voted';
import { PERIODS, num, productPath, type Period, type TrustStats } from './types';
import { useProductBlock } from './use-product-block';

import { formatPercent } from '@/lib/fresh-feed';

// Uy tín: số phiếu mới / bị rút theo kỳ (chọn ở góc khối); dưới chia đôi — cấp huy hiệu hiện tại (không theo kỳ) và bảng
// nhận nhiều phiếu nhất (kỳ + ô tìm riêng).
export function TrustPanel() {
  const [days, setDays] = React.useState<Period>(30);
  const state = useProductBlock<TrustStats>(productPath('trust', { days }));
  return (
    <ReportPanel
      title="Uy tín"
      description={`Phiếu tin tưởng trong ${days} ngày gần nhất.`}
      aside={
        <PeriodPicker
          label="Kỳ của khối Uy tín"
          value={days}
          options={dayOptions(PERIODS)}
          onChange={setDays}
        />
      }
      flush
    >
      <BlockBody state={state}>{(trust) => <TrustBody trust={trust} days={days} />}</BlockBody>
    </ReportPanel>
  );
}

function TrustBody({ trust, days }: { trust: TrustStats; days: number }) {
  return (
    <>
      <MetricGrid
        metrics={[
          { label: 'Phiếu tin tưởng mới', value: num(trust.votes) },
          { label: 'Phiếu bị rút', value: num(trust.revoked) },
          {
            label: 'Tỉ lệ rút',
            value: formatPercent(trust.revokeRatePercent),
            hint: 'Phiếu bị rút trên phiếu mới',
          },
        ]}
      />
      <SeriesChart
        days={days}
        series={[
          {
            key: 'new',
            label: 'Phiếu mới',
            points: trust.daily.trustVotes,
            format: (v) => `${num(v)} phiếu`,
          },
          {
            key: 'revoked',
            label: 'Phiếu bị rút',
            points: trust.daily.trustRevoked,
            format: (v) => `${num(v)} phiếu`,
          },
        ]}
      />
      <div className="grid border-t border-stone-200 lg:grid-cols-2">
        <div className="border-b border-stone-200 px-5 py-5 lg:border-b-0 lg:border-r">
          <h3 className="mb-3 text-sm font-semibold text-stone-700">
            Người dùng theo cấp huy hiệu{' '}
            <span className="font-normal text-stone-500">· hiện tại</span>
          </h3>
          <BadgeLevels levels={trust.levels} />
        </div>
        <div className="min-w-0 px-5 py-5">
          <TopVoted />
        </div>
      </div>
    </>
  );
}
