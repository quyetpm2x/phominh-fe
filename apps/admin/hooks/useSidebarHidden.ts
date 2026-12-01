import * as React from 'react';

const KEY = 'admin-sidebar-hidden';

/** Ẩn / hiện cả thanh sidebar trên màn rộng (màn hẹp vẫn là ngăn trượt riêng). Nhớ trong trình duyệt. */
export function useSidebarHidden() {
  const [hidden, setHidden] = React.useState(false);
  React.useEffect(() => {
    try {
      setHidden(window.localStorage.getItem(KEY) === '1');
    } catch {
      // Không đọc được bộ nhớ trình duyệt → mặc định hiện.
    }
  }, []);
  const set = React.useCallback((next: boolean) => {
    setHidden(next);
    try {
      window.localStorage.setItem(KEY, next ? '1' : '0');
    } catch {
      // Chặn lưu (chế độ riêng tư…) — vẫn ẩn / hiện được, chỉ không nhớ lần sau.
    }
  }, []);
  return { hidden, hide: () => set(true), show: () => set(false) };
}
