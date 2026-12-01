'use client';

import { cn } from '@pho-minh/ui';

import { AdminSelect } from '@/components/admin-select';
import { TabIndicator } from '@/components/tab-indicator';
import type { ActionLogState, CategoryFilter } from '@/hooks/useActionLog';
import { CATEGORY_LABEL, type ActionCategory } from '@/lib/action-log-format';
import { DATE_PRESETS, type DatePreset } from '@/lib/action-log-query';
import { FIELD, FIELD_SM } from '@/lib/field-styles';

// Nhóm "Khác" là mã thao tác lạ — server không liệt kê được nên không có tab; tìm theo chữ vẫn ra.
const CATEGORY_TABS: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  ...(Object.keys(CATEGORY_LABEL) as ActionCategory[])
    .filter((key) => key !== 'other')
    .map((key) => ({ value: key as CategoryFilter, label: CATEGORY_LABEL[key] })),
];

// Thanh lọc A4 gói trong 1 khung: hàng trên tìm chữ + thời gian + admin (khoảng ngày tự chọn mở thêm 1 hàng), hàng dưới
// là tab nhóm thao tác. Mọi bộ lọc chạy ở server.
export function ActionLogToolbar({ log }: { log: ActionLogState }) {
  const { filters } = log;
  return (
    <div className="rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-3 p-3">
        <SearchField value={filters.query} onChange={log.setQuery} />
        <AdminSelect
          ariaLabel="Khoảng thời gian"
          className="w-48"
          value={filters.preset}
          onChange={(value) => log.choosePreset(value as DatePreset)}
          options={DATE_PRESETS}
        />
        {log.adminsLoading || log.admins.length > 1 ? (
          <AdminSelect
            ariaLabel="Admin thực hiện"
            loading={log.adminsLoading}
            className="w-56"
            value={filters.adminId}
            onChange={log.setAdminId}
            options={[{ value: '', label: 'Mọi admin' }, ...log.admins]}
          />
        ) : null}
      </div>
      {filters.preset === 'custom' ? (
        <DateRange from={filters.from} to={filters.to} onDate={log.chooseDate} />
      ) : null}
      <CategoryTabs value={filters.category} onChange={log.setCategory} />
    </div>
  );
}

function SearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative min-w-60 flex-1">
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-600"
      >
        <circle cx="9" cy="9" r="5.5" />
        <path d="m13.5 13.5 3 3" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Tìm theo admin, ID đối tượng, lý do…"
        aria-label="Tìm trong nhật ký"
        className={cn(FIELD, 'pl-9')}
      />
    </div>
  );
}

function DateRange(props: {
  from: string;
  to: string;
  onDate: (edge: 'from' | 'to', value: string) => void;
}) {
  const field = (edge: 'from' | 'to', label: string) => (
    <label className="flex items-center gap-2 text-sm text-stone-700">
      {label}
      <input
        type="date"
        value={props[edge]}
        min={edge === 'to' ? props.from || undefined : undefined}
        max={edge === 'from' ? props.to || undefined : undefined}
        onChange={(event) => props.onDate(edge, event.target.value)}
        className={cn(FIELD_SM, 'w-40 tabular-nums')}
      />
    </label>
  );
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-stone-100 px-3 py-2.5">
      {field('from', 'Từ ngày')}
      {field('to', 'đến ngày')}
      <span className="text-xs text-stone-600">Tính theo giờ Việt Nam, gồm trọn ngày cuối.</span>
    </div>
  );
}

function CategoryTabs(props: { value: CategoryFilter; onChange: (value: CategoryFilter) => void }) {
  return (
    <div
      role="group"
      aria-label="Nhóm thao tác"
      className="relative flex gap-1 overflow-x-auto border-t border-stone-100 px-2"
    >
      <TabIndicator />
      {CATEGORY_TABS.map((tab) => {
        const selected = tab.value === props.value;
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={selected}
            onClick={() => props.onChange(tab.value)}
            className={cn(
              'whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors',
              selected
                ? 'border-primary text-primary font-semibold'
                : 'border-transparent text-stone-700 hover:text-stone-900',
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
