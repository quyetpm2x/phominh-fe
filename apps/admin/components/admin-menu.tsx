'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

import { LoadingButton, SkeletonBlock } from '@/components/admin-loading';
import { ChangePasswordDialog } from '@/components/change-password-dialog';
import { useCurrentAdmin } from '@/hooks/useCurrentAdmin';
import { clearAdminToken } from '@/lib/adminApi';

function initials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(-2)
    .join('');
}

// Dropdown tên + avatar ở topbar, thay cho nút "Thoát" trần trước đây — gộp cả đăng xuất và đổi
// mật khẩu vào 1 chỗ, khớp mô hình "mỗi admin tự quản lý tài khoản của mình" (không có box tên
// giả cứng "Hồng Thắm" nữa, đọc tên thật qua useCurrentAdmin).
export function AdminMenu() {
  const { admin, error: profileError, reload } = useCurrentAdmin();
  const [open, setOpen] = React.useState(false);
  const [changingPassword, setChangingPassword] = React.useState(false);

  const { loggingOut, logoutError, logout } = useAdminLogout();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const menuId = React.useId();

  const close = React.useCallback(() => setOpen(false), []);
  useDismiss(open, close, rootRef, triggerRef);

  if (!admin)
    return profileError ? (
      <button
        type="button"
        onClick={() => void reload()}
        className="border-input text-admin-red-text rounded-md border bg-white px-2.5 py-1.5 text-xs font-medium"
      >
        Chưa tải được hồ sơ. Tải lại
      </button>
    ) : (
      // Cùng cỡ nút tài khoản (h-9) để topbar không nhảy khi có tên.
      <SkeletonBlock label="Đang tải hồ sơ" className="h-9 w-14 flex-none sm:w-40" />
    );

  return (
    <div ref={rootRef} className="relative flex-none">
      <MenuTrigger
        ref={triggerRef}
        name={admin.name}
        open={open}
        menuId={menuId}
        onToggle={() => setOpen((v) => !v)}
      />
      {logoutError ? (
        <p
          role="alert"
          className="text-admin-red-text absolute right-0 top-11 whitespace-nowrap rounded-md bg-white px-2 py-1 text-xs shadow"
        >
          {logoutError}
        </p>
      ) : null}
      {open && (
        <MenuPanel
          id={menuId}
          loggingOut={loggingOut}
          onChangePassword={() => {
            setOpen(false);
            setChangingPassword(true);
          }}
          onLogout={() => void logout()}
        />
      )}
      {changingPassword && <ChangePasswordDialog onClose={() => setChangingPassword(false)} />}
    </div>
  );
}

function MenuPanel({
  id,
  loggingOut,
  onChangePassword,
  onLogout,
}: {
  id: string;
  loggingOut: boolean;
  onChangePassword: () => void;
  onLogout: () => void;
}) {
  return (
    <div
      id={id}
      className="border-border absolute right-0 top-11 z-30 w-56 overflow-hidden rounded-lg border bg-white shadow-lg"
    >
      <button
        type="button"
        onClick={onChangePassword}
        className="border-stone-75 block w-full border-b px-3.5 py-2.5 text-left text-sm hover:bg-stone-50"
      >
        Đổi mật khẩu
      </button>
      <LoadingButton
        loading={loggingOut}
        type="button"
        disabled={loggingOut}
        onClick={onLogout}
        className="text-admin-red-text w-full !justify-start px-3.5 py-2.5 text-left text-sm hover:bg-stone-50"
      >
        {loggingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
      </LoadingButton>
    </div>
  );
}

function MenuTrigger({
  ref,
  name,
  open,
  menuId,
  onToggle,
}: {
  ref: React.Ref<HTMLButtonElement>;
  name: string;
  open: boolean;
  menuId: string;
  onToggle: () => void;
}) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={menuId}
      className="border-border flex h-9 max-w-56 items-center gap-2 whitespace-nowrap rounded-md border bg-white pl-1.5 pr-3 text-sm font-medium hover:bg-stone-50"
    >
      <span
        aria-hidden="true"
        className="bg-admin-wine flex h-6 w-6 flex-none items-center justify-center rounded-full text-xs font-semibold text-white"
      >
        {initials(name)}
      </span>
      <span className="hidden truncate sm:inline">{name}</span>
      <span className="sr-only sm:hidden">Tài khoản {name}</span>
      <span aria-hidden="true" className="text-xs text-stone-600">
        ▾
      </span>
    </button>
  );
}

// Đóng menu khi bấm ra ngoài hoặc nhấn Esc (Esc trả focus về nút mở).
function useDismiss(
  open: boolean,
  close: () => void,
  rootRef: React.RefObject<HTMLElement | null>,
  triggerRef: React.RefObject<HTMLElement | null>,
) {
  React.useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      close();
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close, rootRef, triggerRef]);
}

function useAdminLogout() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [logoutError, setLogoutError] = React.useState<string | null>(null);
  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError(null);
    try {
      await clearAdminToken();
      router.push('/login');
    } catch {
      setLogoutError('Chưa đăng xuất được. Thử lại sau giây lát.');
    } finally {
      setLoggingOut(false);
    }
  }
  return { loggingOut, logoutError, logout };
}
