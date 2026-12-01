import * as React from 'react';

/**
 * Chống response cũ ghi đè response mới: mỗi lần tải gọi `begin()`,
 * chỉ áp kết quả khi hàm nó trả về vẫn còn `true`.
 */
export function useLatestRequest() {
  const latest = React.useRef(0);
  return React.useCallback(() => {
    const id = ++latest.current;
    return () => id === latest.current;
  }, []);
}
