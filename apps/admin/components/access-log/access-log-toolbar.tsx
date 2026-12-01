'use client';

import { cn } from '@pho-minh/ui';

import { AdminSelect } from '@/components/admin-select';
import { TabIndicator } from '@/components/tab-indicator';
import type { AuditLogState } from '@/hooks/useAuditLog';
import { DATA_TYPES } from '@/lib/access-log-format';
import { FIELD } from '@/lib/field-styles';

const TABS: { value: string | undefined; label: string }[] = [
  { value: undefined, label: 'Tất cả' },
  ...Object.entries(DATA_TYPES).map(([value, meta]) => ({ value, label: meta.label })),
];

// Thanh lọc F3 cùng khuôn với A4: hàng trên tìm chữ + admin, hàng dưới là tab loại dữ liệu (lọc ở server).
export function AccessLogToolbar({ log }: { log: AuditLogState }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-3 p-3">
        <SearchField value={log.query} onChange={log.setQuery} />
        {log.adminsLoading || log.admins.length > 1 ? (
          <AdminSelect
            ariaLabel="Admin truy cập"
            loading={log.adminsLoading}
            className="w-56"
            value={log.adminId}
            onChange={log.setAdminId}
            options={[{ value: '', label: 'Mọi admin' }, ...log.admins]}
          />
        ) : null}
      </div>
      <div
        role="group"
        aria-label="Loại dữ liệu"
        className="relative flex gap-1 overflow-x-auto border-t border-stone-100 px-2"
      >
        <TabIndicator />
        {TABS.map((tab) => {
          const selected = tab.value === log.dataType;
          return (
            <button
              key={tab.value ?? 'all'}
              type="button"
              aria-pressed={selected}
              onClick={() => log.setDataType(tab.value)}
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
        placeholder="Tìm theo admin, mã đối tượng, lý do…"
        aria-label="Tìm trong log truy cập"
        className={cn(FIELD, 'pl-9')}
      />
    </div>
  );
}
