'use client';

import * as React from 'react';

import { SkeletonBlock } from '@/components/admin-loading';
import { AdminSelect } from '@/components/admin-select';
import { ClearFiltersButton } from '@/components/clear-filters-button';
import { MatchCount, ToolbarCard, UnderlineTabs } from '@/components/list-toolbar';
import { SearchInput } from '@/components/search-input';
import type { AdminAccountItem } from '@/hooks/useAdminAccounts';
import {
  countAdminRoles,
  EMPTY_ADMIN_FILTER,
  filterAdminAccounts,
  isAdminFilterNarrowed,
  type AdminAccountFilter,
  type AdminRoleFilter,
  type TwoFactorFilter,
} from '@/lib/admin-account-filter';

const TWO_FACTOR_OPTIONS: { value: TwoFactorFilter; label: string }[] = [
  { value: 'all', label: 'Mọi trạng thái 2FA' },
  { value: 'on', label: '2FA đã bật' },
  { value: 'off', label: '2FA chưa bật' },
];

/** Bộ lọc A3 + danh sách đã lọc. Danh sách admin tải 1 lần nên lọc ngay trên client. */
export function useAdminAccountFilter(admins: AdminAccountItem[] | null) {
  const [filter, setFilter] = React.useState<AdminAccountFilter>(EMPTY_ADMIN_FILTER);
  const visible = React.useMemo(
    () => (admins ? filterAdminAccounts(admins, filter) : null),
    [admins, filter],
  );
  const counts = React.useMemo(
    () => (admins ? countAdminRoles(admins, filter) : null),
    [admins, filter],
  );
  const onFilter = (patch: Partial<AdminAccountFilter>) =>
    setFilter((current) => ({ ...current, ...patch }));
  const emptyText =
    admins?.length === 0 ? 'Chưa có tài khoản admin nào.' : 'Không có tài khoản nào khớp bộ lọc.';
  return { filter, onFilter, visible, counts, emptyText };
}

// Đầu bảng A3, cùng khuôn với "Yêu cầu rút tiền": hàng trên là tab vai trò (Owner / Admin) + số khớp, hàng dưới tìm theo
// tên / email và lọc trạng thái xác thực 2 lớp (để rà ai chưa bật 2FA).
export function AdminAccountsToolbar({
  filter,
  onFilter,
  counts,
  matched,
}: {
  filter: AdminAccountFilter;
  onFilter: (patch: Partial<AdminAccountFilter>) => void;
  /** Số cạnh từng tab; null khi đang tải (khung xương chỗ số, không hiện 0 giả). */
  counts: Record<AdminRoleFilter, number> | null;
  /** Số tài khoản đang hiện; null khi đang tải. */
  matched: number | null;
}) {
  return (
    <ToolbarCard
      flush
      tabs={
        <UnderlineTabs
          label="Vai trò"
          tabs={[
            { value: 'all' as const, label: 'Tất cả', count: counts?.all ?? null },
            { value: 'owner' as const, label: 'Owner', count: counts?.owner ?? null },
            { value: 'admin' as const, label: 'Admin', count: counts?.admin ?? null },
          ]}
          value={filter.role}
          onChange={(role) => onFilter({ role })}
        />
      }
      aside={
        matched !== null ? (
          <MatchCount count={matched} unit="tài khoản" />
        ) : (
          <SkeletonBlock label="Đang tải số tài khoản" className="h-4 w-20" />
        )
      }
    >
      <SearchInput
        value={filter.search}
        onSearch={(search) => onFilter({ search })}
        debounce={0}
        label="Tìm tài khoản admin"
        placeholder="Tìm theo tên hoặc email (không cần gõ dấu)…"
      />
      <AdminSelect
        size="sm"
        ariaLabel="Lọc theo xác thực 2 lớp"
        className="w-48"
        value={filter.twoFactor}
        onChange={(twoFactor) => onFilter({ twoFactor: twoFactor as TwoFactorFilter })}
        options={TWO_FACTOR_OPTIONS}
      />
      {isAdminFilterNarrowed(filter) ? (
        <ClearFiltersButton
          onClear={() =>
            onFilter({ search: EMPTY_ADMIN_FILTER.search, twoFactor: EMPTY_ADMIN_FILTER.twoFactor })
          }
        />
      ) : null}
    </ToolbarCard>
  );
}
