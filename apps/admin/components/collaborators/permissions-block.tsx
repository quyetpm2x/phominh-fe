'use client';

import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { PermissionGroups, usePermissionSelection } from '@/components/permission-groups';
import type { PermissionOption } from '@/hooks/useAdminAccounts';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { useAdminResource } from '@/hooks/useAdminResource';
import { updateAdminPermissions } from '@/hooks/useCollaboratorActions';
import { permissionLabelsByGroup } from '@/lib/permission-labels';

const CATALOG_PATH = '/api/admin/permissions';

// Quyền của tài khoản admin CTV trong modal thông tin: xem theo nhóm, người có quyền quản lý tài khoản admin bấm "Sửa
// quyền" để tick lại ngay tại chỗ. Server vẫn chặn theo admin-grant.util (chỉ cấp quyền mình có, manage_admins chỉ Owner
// cấp, CTV đang giữ quyền mình không có thì không sửa được) — lỗi hiện ngay dưới bộ chọn.
export function PermissionsBlock({
  adminId,
  keys,
  onSaved,
}: {
  adminId: string;
  keys: string[];
  /** Lưu xong → tải lại danh sách để modal + bảng cập nhật. */
  onSaved: () => void;
}) {
  const { can } = useAdminPermissions();
  const [editing, setEditing] = React.useState(false);
  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-stone-900">Quyền</h3>
        {can('manage_admins') && !editing ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="text-primary text-sm font-semibold hover:underline"
          >
            Sửa quyền
          </button>
        ) : null}
      </div>
      {editing ? (
        <PermissionEditor
          adminId={adminId}
          initial={keys}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            onSaved();
          }}
        />
      ) : (
        <PermissionList keys={keys} />
      )}
    </div>
  );
}

function PermissionList({ keys }: { keys: string[] }) {
  const { data: catalog } = useAdminResource<PermissionOption[]>(CATALOG_PATH);
  if (keys.length === 0) return <p className="text-sm text-stone-600">Chưa có quyền nào</p>;
  if (!catalog) return <AdminSkeleton rows={Math.min(3, keys.length)} compact />;
  return (
    <ul className="space-y-1.5 text-sm">
      {permissionLabelsByGroup(keys, catalog).map(({ group, labels }) => (
        <li key={group}>
          <span className="text-stone-600">{group}: </span>
          <span className="text-stone-900">{labels.join(', ')}</span>
        </li>
      ))}
    </ul>
  );
}

function PermissionEditor({
  adminId,
  initial,
  onCancel,
  onSaved,
}: {
  adminId: string;
  initial: string[];
  onCancel: () => void;
  onSaved: () => void;
}) {
  const { data: catalog } = useAdminResource<PermissionOption[]>(CATALOG_PATH);
  const selection = usePermissionSelection(initial);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const save = async () => {
    setSaving(true);
    setError(null);
    const failure = await updateAdminPermissions(adminId, [...selection.selected]);
    setSaving(false);
    if (failure) setError(failure);
    else onSaved();
  };
  if (!catalog) return <AdminSkeleton rows={4} compact />;
  return (
    <div className="space-y-3">
      <PermissionGroups
        permissions={catalog}
        selected={selection.selected}
        onToggle={selection.toggle}
        onSetMany={selection.setMany}
      />
      <AdminError message={error} className="rounded-lg px-4 py-3 text-sm" />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="border-input rounded-lg border bg-white px-4 py-2 text-sm font-medium"
        >
          Huỷ
        </button>
        <LoadingButton
          loading={saving}
          type="button"
          disabled={saving}
          onClick={() => void save()}
          className="bg-primary hover:bg-admin-wine-dark rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Lưu quyền
        </LoadingButton>
      </div>
    </div>
  );
}
