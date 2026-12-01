'use client';

import * as React from 'react';

import type { PermissionOption } from '@/hooks/useAdminAccounts';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { grantBlockReason, type GrantAccess } from '@/lib/permission-grant';

export function groupByName(permissions: PermissionOption[]): Record<string, PermissionOption[]> {
  const groups: Record<string, PermissionOption[]> = {};
  for (const p of permissions) {
    (groups[p.groupName] ??= []).push(p);
  }
  return groups;
}

/** Tập quyền đang tick trong 1 form: bật/tắt từng quyền hoặc cả 1 nhóm. */
export function usePermissionSelection(initial: readonly string[] = []) {
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set(initial));
  const setMany = (keys: readonly string[], on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      for (const key of keys) {
        if (on) next.add(key);
        else next.delete(key);
      }
      return next;
    });
  return {
    selected,
    toggle: (key: string) => setMany([key], !selected.has(key)),
    setMany,
  };
}

// Chọn quyền theo nhóm — dùng chung giữa hộp thoại tạo admin (#111) và sửa quyền (#112). Mỗi nhóm 1 thẻ: tên nhóm, đã
// chọn mấy quyền, nút chọn/bỏ cả nhóm; đầu danh sách có tổng số đã chọn và chọn/bỏ tất cả. Quyền mình không cấp được
// (lib/permission-grant) bị khoá kèm lý do; chọn tất cả / cả nhóm bỏ qua các quyền đó.
export function PermissionGroups({
  permissions,
  selected,
  onToggle,
  onSetMany,
}: {
  permissions: PermissionOption[];
  selected: Set<string>;
  onToggle: (key: string) => void;
  onSetMany: (keys: string[], on: boolean) => void;
}) {
  const { access } = useAdminPermissions();
  const allKeys = permissions.map((p) => p.permissionKey);
  const grantable = allKeys.filter((key) => !grantBlockReason(key, access));
  const allOn = grantable.every((key) => selected.has(key));
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-semibold text-stone-900">
          Quyền{' '}
          <span className="font-normal text-stone-600">
            (đã chọn {selected.size}/{allKeys.length})
          </span>
        </div>
        <button
          type="button"
          onClick={() => onSetMany(grantable, !allOn)}
          className="text-primary text-sm font-semibold hover:underline"
        >
          {allOn ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
        </button>
      </div>
      <div className="mt-2.5 gap-3 sm:columns-2">
        {Object.entries(groupByName(permissions)).map(([groupName, items]) => (
          <PermissionGroup
            key={groupName}
            name={groupName}
            items={items}
            selected={selected}
            access={access}
            onToggle={onToggle}
            onSetMany={onSetMany}
          />
        ))}
      </div>
    </div>
  );
}

function PermissionGroup({
  name,
  items,
  selected,
  access,
  onToggle,
  onSetMany,
}: {
  name: string;
  items: PermissionOption[];
  selected: Set<string>;
  access: GrantAccess | null;
  onToggle: (key: string) => void;
  onSetMany: (keys: string[], on: boolean) => void;
}) {
  const keys = items.map((p) => p.permissionKey);
  const grantable = keys.filter((key) => !grantBlockReason(key, access));
  const count = keys.filter((key) => selected.has(key)).length;
  const allOn = grantable.every((key) => selected.has(key));
  return (
    <fieldset className="border-border mb-3 break-inside-avoid rounded-xl border bg-white">
      <legend className="sr-only">{name}</legend>
      <div className="flex items-center justify-between gap-2 border-b border-stone-100 bg-stone-50 px-3 py-2">
        <span aria-hidden="true" className="text-sm font-semibold text-stone-900">
          {name}{' '}
          <span className="font-normal text-stone-600">
            {count}/{keys.length}
          </span>
        </span>
        <button
          type="button"
          aria-label={`${allOn ? 'Bỏ chọn' : 'Chọn'} cả nhóm ${name}`}
          disabled={grantable.length === 0}
          onClick={() => onSetMany(grantable, !allOn)}
          className="text-primary text-xs font-semibold hover:underline disabled:cursor-not-allowed disabled:text-stone-400 disabled:no-underline"
        >
          {allOn ? 'Bỏ cả nhóm' : 'Chọn cả nhóm'}
        </button>
      </div>
      <div className="px-3 py-1.5">
        {items.map((p) => (
          <PermissionCheckbox
            key={p.id}
            permission={p}
            checked={selected.has(p.permissionKey)}
            blockedReason={grantBlockReason(p.permissionKey, access)}
            onToggle={onToggle}
          />
        ))}
      </div>
    </fieldset>
  );
}

function PermissionCheckbox({
  permission,
  checked,
  blockedReason,
  onToggle,
}: {
  permission: PermissionOption;
  checked: boolean;
  blockedReason: string | null;
  onToggle: (key: string) => void;
}) {
  return (
    <label
      className={`flex items-start gap-2.5 py-1.5 text-sm ${blockedReason ? 'cursor-not-allowed text-stone-500' : 'cursor-pointer'}`}
    >
      <input
        type="checkbox"
        className="accent-primary mt-0.5 h-4 w-4 flex-none"
        checked={checked}
        disabled={Boolean(blockedReason)}
        onChange={() => onToggle(permission.permissionKey)}
      />
      <span>
        {permission.label}
        {blockedReason ? <span className="text-xs text-stone-500"> · {blockedReason}</span> : null}
      </span>
    </label>
  );
}
