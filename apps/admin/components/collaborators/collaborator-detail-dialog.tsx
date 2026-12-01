'use client';

import * as React from 'react';

import { KpiCell } from './kpi-cell';
import { PasswordResetSection } from './password-reset-section';
import { PermissionsBlock } from './permissions-block';

import { AdminDialog, AdminDialogFooter, DialogCancelButton } from '@/components/admin-dialog';
import type { CollaboratorStatsItem } from '@/hooks/useCollaborators';
import { peakHourText } from '@/lib/collaborator-kpi';

const SECTION_TITLE = 'mb-2.5 text-sm font-semibold text-stone-900';
const JOINED = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  dateStyle: 'short',
});

// Thông tin 1 cộng tác viên (bấm vào dòng ở bảng E4): KPI kỳ đang xem, tài khoản đăng nhập admin + quyền đang có,
// sửa quyền và đổi mật khẩu đăng nhập admin cho họ.
export function CollaboratorDetailDialog({
  item,
  periodLabel,
  onChanged,
  onClose,
}: {
  item: CollaboratorStatsItem;
  /** Kỳ KPI đang xem trên bảng, vd "Tháng 11/2026". */
  periodLabel: string;
  /** Sửa quyền xong → tải lại danh sách. */
  onChanged: () => void;
  onClose: () => void;
}) {
  return (
    <AdminDialog
      title={item.name}
      description={
        <span className="tabular-nums">
          {item.phoneNumber} · CTV từ {JOINED.format(new Date(item.createdAt))}
        </span>
      }
      onClose={onClose}
      className="max-w-2xl"
    >
      <div className="mt-5 space-y-6">
        <section aria-label="Kết quả kỳ đang xem">
          <h3 className={SECTION_TITLE}>Kết quả · {periodLabel}</h3>
          <dl className="grid grid-cols-2 gap-4 rounded-lg border border-stone-200 p-4 sm:grid-cols-4">
            <Stat label="Bài đăng">
              <KpiCell label="Bài đăng" count={item.postsCount} target={item.postsTarget} />
            </Stat>
            <Stat label="Lượt thích">
              <KpiCell label="Lượt thích" count={item.votesCount} target={item.votesTarget} />
            </Stat>
            <Stat label="Bình luận">
              <KpiCell label="Bình luận" count={item.commentsCount} target={item.commentsTarget} />
            </Stat>
            <Stat label="Giờ cao điểm">
              <span className="text-sm font-semibold tabular-nums text-stone-900">
                {peakHourText(item.peakHour)}
              </span>
            </Stat>
          </dl>
        </section>
        <AdminAccountSection item={item} onChanged={onChanged} />
      </div>
      <AdminDialogFooter>
        <DialogCancelButton label="Đóng" />
      </AdminDialogFooter>
    </AdminDialog>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="mb-1 text-xs text-stone-600">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function AdminAccountSection({
  item,
  onChanged,
}: {
  item: CollaboratorStatsItem;
  onChanged: () => void;
}) {
  const account = item.adminAccount;
  if (!account) {
    return (
      <section aria-label="Tài khoản admin">
        <h3 className={SECTION_TITLE}>Tài khoản admin</h3>
        <p className="text-sm text-stone-600">
          Chưa có tài khoản đăng nhập trang admin (CTV đánh dấu trước khi có tính năng này). Gỡ rồi
          thêm lại để tạo đăng nhập.
        </p>
      </section>
    );
  }
  return (
    <>
      <section aria-label="Tài khoản admin">
        <h3 className={SECTION_TITLE}>Tài khoản admin</h3>
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[8rem_1fr]">
          <dt className="text-stone-600">Email đăng nhập</dt>
          <dd className="break-all text-stone-900">{account.email}</dd>
          <dt className="text-stone-600">Xác thực 2 lớp</dt>
          <dd className={account.twoFactorEnabled ? 'text-admin-green' : 'text-stone-900'}>
            {account.twoFactorEnabled ? 'Đã bật' : 'Chưa bật'}
          </dd>
        </dl>
      </section>
      <section aria-label="Quyền" className="border-t border-stone-200 pt-5">
        <PermissionsBlock adminId={account.id} keys={account.permissionKeys} onSaved={onChanged} />
      </section>
      <section aria-label="Đổi mật khẩu" className="border-t border-stone-200 pt-5">
        <h3 className={SECTION_TITLE}>Đổi mật khẩu</h3>
        <PasswordResetSection adminId={account.id} name={item.name} />
      </section>
    </>
  );
}
