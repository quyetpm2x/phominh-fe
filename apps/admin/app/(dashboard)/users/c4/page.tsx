'use client';

import * as React from 'react';

import { RulesPanel } from './_components/rules-panel';
import { SignalCard } from './_components/signal-card';
import { SignalsToolbar } from './_components/signals-toolbar';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton, SkeletonBlock } from '@/components/admin-loading';
import { useFraudSignals, type FraudSignal } from '@/hooks/useFraudSignals';
import {
  EMPTY_FRAUD_FILTER,
  countFraudGroups,
  filterFraudSignals,
  isFraudFilterNarrowed,
  type FraudSignalFilter,
} from '@/lib/fraud-signal-filter';
import { fetchedAtLabel } from '@/lib/payout-list';

// Chỉ là cờ tham khảo, không tự động khoá: admin quyết định thủ công.
export default function UsersC4Page() {
  const { signals, error, computedAt, refresh, recomputing } = useFraudSignals();
  const [filter, setFilter] = React.useState(EMPTY_FRAUD_FILTER);
  const shown = signals && filterFraudSignals(signals, filter);
  const firstLoad = signals === null && !error;

  return (
    <>
      <div className="border-admin-amber-soft-border bg-admin-amber-soft text-admin-amber-text mb-4 rounded-lg border px-4 py-3 text-sm leading-relaxed">
        Chỉ là cờ tham khảo — hệ thống không tự động khoá tài khoản dựa trên các tín hiệu này. Bấm
        vào từng tài khoản để xem chi tiết trước khi quyết định.
      </div>
      <RulesPanel />
      <RefreshLine
        computedAt={computedAt}
        firstLoad={firstLoad}
        recomputing={recomputing}
        onRefresh={() => void refresh()}
      />
      <AdminError message={error} />
      {signals?.length ? (
        <SignalsToolbar
          filter={filter}
          onChange={setFilter}
          counts={countFraudGroups(signals, filter)}
          matched={shown?.length ?? 0}
        />
      ) : firstLoad ? (
        <SkeletonBlock label="" className="mb-3 block h-[6.25rem] w-full rounded-xl" />
      ) : null}
      {!error || signals !== null ? (
        <SignalList signals={shown} empty={emptyText(signals?.length ?? 0, filter)} />
      ) : null}
    </>
  );
}

function RefreshLine(props: {
  computedAt: string | null;
  firstLoad: boolean;
  recomputing: boolean;
  onRefresh: () => void;
}) {
  if (!props.computedAt) {
    return props.firstLoad ? (
      <div className="mb-3 flex justify-end">
        <SkeletonBlock label="" className="h-[1.875rem] w-80 max-w-full" />
      </div>
    ) : null;
  }
  return (
    <div className="mb-3 flex items-center justify-end gap-3 text-xs text-stone-600">
      <span>{fetchedAtLabel(Date.parse(props.computedAt))} · kết quả giữ 10 phút</span>
      <LoadingButton
        type="button"
        loading={props.recomputing}
        onClick={props.onRefresh}
        className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50"
      >
        Làm mới
      </LoadingButton>
    </div>
  );
}

function emptyText(total: number, filter: FraudSignalFilter): string {
  if (total === 0) return 'Chưa phát hiện tín hiệu bất thường nào.';
  if (isFraudFilterNarrowed(filter))
    return 'Không có tín hiệu nào khớp bộ lọc. Thử bỏ bớt điều kiện hoặc bấm "Xoá bộ lọc".';
  return 'Nhóm này chưa có tín hiệu nào.';
}

function SignalList({ signals, empty }: { signals: FraudSignal[] | null; empty: string }) {
  if (signals === null) return <AdminSkeleton />;
  if (signals.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-stone-300 bg-white/60 px-5 py-8 text-center text-sm text-stone-600">
        {empty}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3.5">
      {signals.map((s, i) => (
        <SignalCard key={`${s.type}-${s.detectedAt}-${i}`} signal={s} />
      ))}
    </div>
  );
}
