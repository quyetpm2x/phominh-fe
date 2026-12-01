import * as React from 'react';

/**
 * Chống response cũ ghi đè response mới khi đổi bộ lọc liên tục: mỗi lần tải gọi `begin()`,
 * chỉ áp kết quả khi hàm trả về vẫn còn `true` (chưa có lần tải nào mới hơn).
 */
export function useLatestRequest() {
  const latest = React.useRef(0);
  return React.useCallback(() => {
    const id = ++latest.current;
    return () => id === latest.current;
  }, []);
}
