'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';

import { UserActionDialog } from '@/components/users/user-action-dialog';
import { MenuButton, MenuList, type Item } from '@/components/users/user-actions-menu-parts';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { lockActions, type AccountStatus } from '@/lib/accountLockActions';
import { requiredPermission, type UserAction } from '@/lib/user-action-request';

function buildGroups(
  user: MenuUser,
  can: (key: string) => boolean,
): { title: string; items: Item[] }[] {
  const status: Item[] = lockActions(user.accountStatus).map((lock) => ({
    type: 'action',
    danger: lock.danger,
    action: {
      kind: 'status',
      status: lock.status,
      restrictDays: lock.restrictDays,
      label: lock.label,
      danger: lock.danger,
      needsReason: lock.needsReason,
    },
  }));
  const more: Item[] = [
    {
      type: 'action',
      danger: true,
      action: {
        kind: 'sessions',
        label: 'Đăng xuất mọi thiết bị',
        danger: true,
        needsReason: true,
      },
    },
  ];
  if (user.isCollaborator !== undefined)
    more.push({
      type: 'action',
      action: {
        kind: 'collaborator',
        on: !user.isCollaborator,
        label: user.isCollaborator ? 'Bỏ cộng tác viên' : 'Đánh dấu cộng tác viên',
        needsReason: false,
      },
    });
  const copy: Item[] = [
    { type: 'copy', label: 'Sao chép SĐT', value: user.phoneNumber },
    { type: 'copy', label: 'Sao chép ID', value: user.id },
  ];
  // Ẩn thao tác admin không có quyền; nhóm rỗng thì bỏ luôn tiêu đề.
  const allowed = (items: Item[]) =>
    items.filter((item) => item.type === 'copy' || can(requiredPermission(item.action)));
  return [
    { title: 'Tài khoản', items: allowed(status) },
    { title: 'Khác', items: allowed(more) },
    { title: 'Sao chép', items: copy },
  ].filter((group) => group.items.length > 0);
}

export interface MenuUser {
  id: string;
  name: string;
  phoneNumber: string;
  accountStatus: AccountStatus;
  /** Chỉ modal hồ sơ biết; bảng C1 không có thì ẩn mục cộng tác viên. */
  isCollaborator?: boolean;
}

/** Vị trí menu theo nút mở (position: fixed) — không bị khung cuộn ngang của bảng cắt mất. */
function menuPosition(button: HTMLElement, height: number) {
  const rect = button.getBoundingClientRect();
  const below = window.innerHeight - rect.bottom > height + 8;
  return {
    right: Math.max(8, window.innerWidth - rect.right),
    top: below ? rect.bottom + 4 : Math.max(8, rect.top - height - 4),
  };
}

// Nút "Thao tác" (modal) hoặc "⋯" (dòng bảng) mở menu: khoá / hạn chế / mở lại, đăng xuất mọi thiết bị, cộng tác viên,
// sao chép. Thao tác thay đổi dữ liệu luôn qua hộp thoại xác nhận (kèm lý do khi cần).
export function UserActionsMenu({ user, compact }: { user: MenuUser; compact?: boolean }) {
  const { can } = useAdminPermissions();
  const button = React.useRef<HTMLButtonElement>(null);
  const menu = React.useRef<HTMLDivElement>(null);
  const [position, setPosition] = React.useState<{ top: number; right: number } | null>(null);
  const [pending, setPending] = React.useState<UserAction | null>(null);
  const [copied, setCopied] = React.useState<string | null>(null);
  const close = React.useCallback(() => setPosition(null), []);
  useDismiss(position !== null, [button, menu], close);
  React.useEffect(() => {
    if (position) menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [position]);

  const choose = (item: Item) => {
    if (item.type === 'copy') {
      void navigator.clipboard?.writeText(item.value).then(() => setCopied(item.label));
      window.setTimeout(() => setCopied(null), 1500);
    } else setPending(item.action);
    close();
    button.current?.focus();
  };

  return (
    <>
      <MenuButton
        ref={button}
        compact={compact}
        open={position !== null}
        copied={copied}
        name={user.name}
        onToggle={() =>
          setPosition((old) => (old || !button.current ? null : menuPosition(button.current, 340)))
        }
      />
      {/* Portal ra ngoài dòng bảng: tổ tiên có transform / stacking context làm menu fixed lệch chỗ và bị dòng dưới
          vẽ đè. Trong modal <dialog> thì gắn vào chính dialog (top layer), gắn vào body sẽ nằm dưới modal. */}
      {position && button.current
        ? createPortal(
            <MenuList
              ref={menu}
              position={position}
              groups={buildGroups(user, can)}
              onChoose={choose}
            />,
            button.current.closest('dialog') ?? document.body,
          )
        : null}
      {pending ? (
        <UserActionDialog
          userId={user.id}
          userName={user.name}
          action={pending}
          onClose={() => setPending(null)}
        />
      ) : null}
    </>
  );
}

/** Bấm ra ngoài / Esc / cuộn trang → đóng menu. */
function useDismiss(
  open: boolean,
  refs: React.RefObject<HTMLElement | null>[],
  onDismiss: () => void,
) {
  React.useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!refs.some((ref) => ref.current?.contains(event.target as Node))) onDismiss();
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onDismiss();
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onDismiss, true);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onDismiss, true);
    };
  }, [open, refs, onDismiss]);
}
