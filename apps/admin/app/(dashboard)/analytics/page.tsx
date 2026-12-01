'use client';

import { useSearchParams } from 'next/navigation';
import * as React from 'react';

import { AnalyticsChrome } from './_components/analytics-chrome';
import { AnalyticsG1, G1_DEFAULT_DAYS } from './_tabs/g1';
import { AnalyticsG2 } from './_tabs/g2';
import { AnalyticsG3 } from './_tabs/g3';
import { AnalyticsG4 } from './_tabs/g4';
import { AnalyticsG5 } from './_tabs/g5';
import { AnalyticsG7 } from './_tabs/g7';
import { AnalyticsG8 } from './_tabs/g8';

import { useEnterAnimation } from '@/hooks/useEnterAnimation';
import { analyticsTab, type AnalyticsTab } from '@/lib/nav';

interface TabDef {
  View: () => React.ReactNode;
  /** Bộ lọc tab đó thật sự dùng — chỉ hiện đúng bộ lọc này cạnh thanh tab. */
  range?: boolean;
  area?: boolean;
  defaultDays?: number;
}

const TABS: Record<AnalyticsTab, TabDef> = {
  G1: { View: AnalyticsG1, range: true, area: true, defaultDays: G1_DEFAULT_DAYS },
  G2: { View: AnalyticsG2, range: true, area: true },
  G3: { View: AnalyticsG3, range: true, area: true },
  G4: { View: AnalyticsG4, range: true, area: true },
  G5: { View: AnalyticsG5, range: true, area: true },
  G7: { View: AnalyticsG7, range: true },
  G8: { View: AnalyticsG8 },
};

// Thống kê G1–G8 trên 1 trang: tab + bộ lọc đều nằm trên URL (?tab=g7&days=30&area=…), chuyển tab giữ nguyên bộ lọc.
// Thanh tab dựng 1 lần ở đây (không nằm trong từng tab) nên đổi tab thì thanh đứng yên, gạch chân trượt sang; chỉ phần
// nội dung bên dưới hiện dần. `key` theo tab để mỗi tab mở ra với state sạch.
export default function AnalyticsPage() {
  const tab = analyticsTab(useSearchParams().get('tab'));
  const { View, ...chrome } = TABS[tab];
  const contentRef = React.useRef<HTMLDivElement>(null);
  useEnterAnimation(contentRef, tab);
  return (
    <>
      <AnalyticsChrome current={tab} {...chrome} />
      <div ref={contentRef}>
        <View key={tab} />
      </div>
    </>
  );
}
