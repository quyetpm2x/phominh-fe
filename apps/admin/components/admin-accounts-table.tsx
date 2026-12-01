'use client';

import { AdminSkeleton, LoadingButton } from '@/components/admin-loading';
import { Pill } from '@/components/pill';
import type { AdminAccountItem } from '@/hooks/useAdminAccounts';

/** Cột: thành viên · vai trò · quyền · 2FA · tạo lúc · hành động — dùng chung cho dòng tiêu đề và từng dòng. */
const COLUMNS =
  'grid grid-cols-[minmax(0,1fr)_5.5rem_5.5rem_6rem_6rem_auto] items-center gap-3 px-5';

function initials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(-2)
    .join('');
}

// Bảng tài khoản admin (A8): mỗi dòng có trạng thái xác thực 2 lớp; ai đang bật thì có nút "Đặt lại 2FA" (dùng khi người đó
// mất điện thoại). Xác nhận + gọi API do panel lo.
export function AdminAccountsTable(props: {
  admins: AdminAccountItem[] | null;
  /** Chữ khi không có dòng nào (chưa có admin / không khớp bộ lọc). */
  emptyText: string;
  permissionTotal: number | null;
  resettingId: string | null;
  onEdit: (id: string) => void;
  onResetTwoFactor: (admin: AdminAccountItem) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[44rem]">
        <div
          className={`${COLUMNS} border-b border-stone-100 py-2 text-xs font-semibold text-stone-600`}
        >
          <div>Thành viên</div>
          <div>Vai trò</div>
          <div>Quyền</div>
          <div>Xác thực 2 lớp</div>
          <div>Tạo lúc</div>
          <div />
        </div>
        {props.admins === null ? (
          <AdminSkeleton />
        ) : props.admins.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-stone-600">{props.emptyText}</p>
        ) : (
          props.admins.map((admin) => (
            <AdminRow
              key={admin.id}
              admin={admin}
              permissionTotal={props.permissionTotal}
              resetting={props.resettingId === admin.id}
              onEdit={() => props.onEdit(admin.id)}
              onResetTwoFactor={() => props.onResetTwoFactor(admin)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function AdminRow(props: {
  admin: AdminAccountItem;
  permissionTotal: number | null;
  resetting: boolean;
  onEdit: () => void;
  onResetTwoFactor: () => void;
}) {
  const { admin, permissionTotal } = props;
  return (
    <div className={`${COLUMNS} border-stone-75 border-b py-3 text-sm last:border-0`}>
      <AdminIdentity name={admin.name} email={admin.email} />
      <div>
        {/* Vai trò không phải trạng thái tốt/xấu: Owner dùng màu thương hiệu (rượu vang), Admin trung tính. */}
        <Pill
          tone="neutral"
          className={admin.isOwner ? 'bg-primary-soft-200 text-primary' : undefined}
        >
          {admin.isOwner ? 'Owner' : 'Admin'}
        </Pill>
      </div>
      <div className="text-xs text-stone-600">
        {admin.isOwner
          ? 'Toàn quyền'
          : `${admin.permissionKeys.length}${permissionTotal ? `/${permissionTotal}` : ''} quyền`}
      </div>
      <div>
        <Pill tone={admin.twoFactorEnabled ? 'ok' : 'warn'}>
          {admin.twoFactorEnabled ? 'Đã bật' : 'Chưa bật'}
        </Pill>
      </div>
      <div className="text-xs tabular-nums text-stone-600">
        {new Date(admin.createdAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
      </div>
      <RowActions {...props} />
    </div>
  );
}

function RowActions(props: {
  admin: AdminAccountItem;
  resetting: boolean;
  onEdit: () => void;
  onResetTwoFactor: () => void;
}) {
  const { admin } = props;
  return (
    <div className="flex justify-end gap-1.5">
      {admin.twoFactorEnabled ? (
        <LoadingButton
          type="button"
          loading={props.resetting}
          onClick={props.onResetTwoFactor}
          aria-label={`Đặt lại xác thực 2 lớp của ${admin.name}`}
          className="text-admin-red-text hover:bg-admin-red-soft whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold"
        >
          Đặt lại 2FA
        </LoadingButton>
      ) : null}
      {admin.isOwner ? null : (
        <button
          type="button"
          onClick={props.onEdit}
          aria-label={`Sửa quyền của ${admin.name}`}
          className="border-input whitespace-nowrap rounded-md border bg-white px-2.5 py-1.5 text-xs font-medium"
        >
          Sửa quyền
        </button>
      )}
    </div>
  );
}

function AdminIdentity({ name, email }: { name: string; email: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className="bg-muted flex h-7 w-7 flex-none items-center justify-center rounded-full text-xs font-semibold"
      >
        {initials(name)}
      </span>
      <span className="min-w-0">
        <span className="block font-medium">{name}</span>
        <span className="block break-all font-mono text-xs text-stone-600">{email}</span>
      </span>
    </div>
  );
}
