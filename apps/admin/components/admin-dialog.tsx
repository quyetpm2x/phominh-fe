'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

/** Thời lượng hiệu ứng đóng — khớp `.admin-dialog[data-closing]` ở app/globals.css. */
const DIALOG_CLOSE_MS = 140;

/** Đóng có hiệu ứng rồi gọi `then` (mặc định: onClose của hộp thoại) — vd xác nhận xong mới báo kết quả cho nơi gọi. */
export type AnimatedClose = (then?: () => void) => void;

const CloseContext = React.createContext<AnimatedClose>(() => {});
/** Đóng hộp thoại đang chứa component này, có hiệu ứng (dùng cho nút Huỷ / nút đóng bên trong). */
export const useAdminDialogClose = () => React.useContext(CloseContext);

/**
 * Đóng có hiệu ứng: bật cờ `closing` (CSS chạy hiệu ứng), hết thời lượng mới gọi `then` / onClose. Giảm chuyển động →
 * gọi ngay. Dùng chung cho AdminDialog và các modal tự dựng (modal chi tiết bài).
 */
export function useAnimatedClose(onClose: () => void) {
  const [closing, setClosing] = React.useState(false);
  const finish = React.useRef(onClose);
  if (!closing) finish.current = onClose;
  const requestClose = React.useCallback<AnimatedClose>((then) => {
    if (typeof then === 'function') finish.current = then;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish.current();
    else setClosing(true);
  }, []);
  React.useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => finish.current(), DIALOG_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [closing]);
  return { closing, requestClose };
}

/**
 * Hộp thoại dùng chung, dựa trên <dialog> gốc mở bằng showModal(): trình duyệt tự khoá nền,
 * giữ focus bên trong, Esc để đóng và trả focus về nút đã mở. Đóng bằng Esc hay bấm ra nền
 * đều gọi onClose; component cha quyết định có unmount hay không. Mở/đóng có hiệu ứng (tắt khi người dùng bật giảm
 * chuyển động): đóng thì chạy hiệu ứng xong mới gọi onClose.
 */
export function AdminDialog({
  title,
  description,
  onClose,
  className,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  onClose: () => void;
  className?: string;
  /** Nội dung; dạng hàm thì nhận `close` để tự đóng có hiệu ứng (vd sau khi lưu xong). */
  children: React.ReactNode | ((close: AnimatedClose) => React.ReactNode);
}) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();
  const descId = React.useId();

  const { closing, requestClose } = useAnimatedClose(onClose);

  React.useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      data-closing={closing ? '' : undefined}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
      className={cn(
        'admin-dialog border-border text-foreground w-full max-w-sm overscroll-contain rounded-lg border bg-white p-0 shadow-xl backdrop:bg-black/40',
        className,
      )}
    >
      <div className="p-5">
        <h2 id={titleId} className="text-base font-semibold">
          {title}
        </h2>
        {description ? (
          <div id={descId} className="mt-1.5 text-sm leading-relaxed text-stone-700">
            {description}
          </div>
        ) : null}
        <CloseContext.Provider value={requestClose}>
          {typeof children === 'function' ? children(requestClose) : children}
        </CloseContext.Provider>
      </div>
    </dialog>
  );
}

/** Hàng nút ở chân hộp thoại, dính đáy khi nội dung dài phải cuộn (hộp thoại là khung cuộn). */
export function AdminDialogFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-border sticky bottom-0 -mx-5 -mb-5 mt-5 flex justify-end gap-2 border-t bg-white px-5 py-3">
      {children}
    </div>
  );
}

/** Nút Huỷ ở chân hộp thoại: đóng có hiệu ứng. */
export function DialogCancelButton({
  label = 'Huỷ',
  className = 'border-input rounded-lg border bg-white px-4 py-2 text-sm font-medium',
}: {
  label?: string;
  className?: string;
}) {
  const close = useAdminDialogClose();
  return (
    <button type="button" onClick={() => close()} className={className}>
      {label}
    </button>
  );
}
