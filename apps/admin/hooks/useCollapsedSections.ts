import * as React from 'react';

const KEY = 'admin-nav-collapsed';

function load(): Set<string> {
  try {
    const raw = window.localStorage.getItem(KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function save(ids: Set<string>) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify([...ids]));
  } catch {
    // Trình duyệt chặn lưu (chế độ riêng tư…) — menu vẫn chạy, chỉ không nhớ lần sau.
  }
}

/**
 * Mục menu đang THU GỌN (mặc định trống = mở hết). Nhớ trong trình duyệt để lần sau mở admin giữ nguyên. Mục chứa trang
 * đang mở luôn được mở ra khi chuyển trang. `toggleAll`: còn mục nào đóng thì mở hết, không thì thu gọn hết (trừ mục đang
 * mở trang để không mất chỗ đang đứng).
 */
export function useCollapsedSections(allIds: readonly string[], activeId: string | undefined) {
  const [collapsed, setCollapsed] = React.useState<Set<string>>(() => new Set());
  React.useEffect(() => setCollapsed(load()), []);
  const update = React.useCallback((next: Set<string>) => {
    setCollapsed(next);
    save(next);
  }, []);
  React.useEffect(() => {
    if (!activeId) return;
    setCollapsed((prev) => {
      if (!prev.has(activeId)) return prev;
      const next = new Set(prev);
      next.delete(activeId);
      save(next);
      return next;
    });
  }, [activeId]);
  const toggle = (id: string) => {
    const next = new Set(collapsed);
    if (!next.delete(id)) next.add(id);
    update(next);
  };
  const anyCollapsed = collapsed.size > 0;
  const toggleAll = () =>
    update(anyCollapsed ? new Set() : new Set(allIds.filter((id) => id !== activeId)));
  return { collapsed, toggle, toggleAll, anyCollapsed };
}
