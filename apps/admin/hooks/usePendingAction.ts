import * as React from 'react';

/** Khoá đồng bộ ngay khi bấm, trước lần render tiếp theo; giải phóng cả khi API lỗi. */
export function usePendingAction() {
  const [pending, setPending] = React.useState<string | null>(null);
  const lock = React.useRef(false);
  const run = async <T>(key: string, work: () => Promise<T>): Promise<T | undefined> => {
    if (lock.current) return undefined;
    lock.current = true;
    setPending(key);
    try {
      return await work();
    } finally {
      lock.current = false;
      setPending(null);
    }
  };
  return { pending, run };
}
