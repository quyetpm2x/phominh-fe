'use client';

import * as React from 'react';

import { AdminAccountsTable } from '@/components/admin-accounts-table';
import { AdminAccountsToolbar, useAdminAccountFilter } from '@/components/admin-accounts-toolbar';
import { AdminError } from '@/components/admin-error';
import { useConfirm } from '@/components/confirm-dialog';
import { CreateAdminDialog } from '@/components/create-admin-dialog';
import { EditAdminPermissionsDialog } from '@/components/edit-admin-permissions-dialog';
import { useAdminAccounts, type AdminAccountItem } from '@/hooks/useAdminAccounts';

// Thay AdminsTable mock cũ (tai-lieu-chuc-nang.md #111/#113) — dữ liệu THẬT từ bảng admin_users,
// không phải mock ADMINS[] nữa.
export function AdminAccountsPanel() {
  const accounts = useAdminAccounts();
  const { admins, permissions, error, creating, savingId, createAdmin, updatePermissions } =
    accounts;
  const resetTwoFactor = useResetTwoFactorConfirm(accounts.resetTwoFactor);
  const list = useAdminAccountFilter(admins);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const editing = admins?.find((admin) => admin.id === editingId) ?? null;
  // Hộp thoại đang mở thì lỗi hiện trong hộp thoại, không lặp lại ở bảng phía sau.
  const dialogOpen = formOpen || editing !== null;

  return (
    <section className="border-border bg-background overflow-hidden rounded-lg border">
      <PanelHeader canAdd={Boolean(permissions)} onAdd={() => setFormOpen(true)} />

      <AdminError
        message={dialogOpen ? null : error}
        className="border-x-0 border-t-0 px-5 py-3 text-sm"
      />

      {formOpen && permissions ? (
        <CreateAdminDialog
          permissions={permissions}
          creating={creating}
          error={error}
          onClose={() => setFormOpen(false)}
          onSubmit={createAdmin}
        />
      ) : null}
      {editing && permissions ? (
        <EditAdminPermissionsDialog
          admin={editing}
          permissions={permissions}
          saving={savingId === editing.id}
          error={error}
          onClose={() => setEditingId(null)}
          onSave={(keys) => updatePermissions(editing.id, keys)}
        />
      ) : null}

      {!error || admins !== null ? (
        <>
          <AdminAccountsToolbar
            filter={list.filter}
            onFilter={list.onFilter}
            counts={list.counts}
            matched={list.visible?.length ?? null}
          />
          <AdminAccountsTable
            admins={list.visible}
            emptyText={list.emptyText}
            permissionTotal={permissions?.length ?? null}
            resettingId={accounts.resettingId}
            onEdit={setEditingId}
            onResetTwoFactor={(admin) => void resetTwoFactor.run(admin)}
          />
        </>
      ) : null}
      {resetTwoFactor.dialog}
    </section>
  );
}

// Đặt lại 2FA làm tài khoản kia tạm chỉ cần mật khẩu để vào → hỏi lại, nói rõ hệ quả và việc cần làm tiếp.
function useResetTwoFactorConfirm(reset: (adminId: string) => Promise<boolean>) {
  const [confirm, dialog] = useConfirm();
  const run = async (admin: AdminAccountItem) => {
    const ok = await confirm({
      title: `Đặt lại xác thực 2 lớp của ${admin.name}?`,
      description:
        'Dùng khi người này mất điện thoại. 2FA của họ bị tắt và mọi phiên đang đăng nhập bị đăng xuất; lần tới chỉ cần mật khẩu để vào — nhắc họ bật lại ngay ở màn Bảo mật tài khoản. Thao tác được ghi vào nhật ký.',
      confirmLabel: 'Đặt lại 2FA',
      tone: 'danger',
    });
    if (ok) await reset(admin.id);
  };
  return { run, dialog };
}

function PanelHeader({ canAdd, onAdd }: { canAdd: boolean; onAdd: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-stone-100 px-5 py-4">
      <div>
        <h2 className="text-sm font-semibold">Tài khoản admin</h2>
        <p className="mt-1 text-xs text-stone-600">
          Chỉ chủ sở hữu mới cấp phát hoặc thu hồi được quyền.
        </p>
      </div>
      <button
        type="button"
        disabled={!canAdd}
        onClick={onAdd}
        className="bg-primary flex-none rounded-lg px-3.5 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        Thêm admin
      </button>
    </div>
  );
}
