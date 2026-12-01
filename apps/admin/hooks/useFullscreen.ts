'use client';

import * as React from 'react';

/**
 * Phóng 1 khối lên toàn màn hình. Ưu tiên Fullscreen API (che cả thanh trình duyệt); trình duyệt không hỗ trợ hoặc từ
 * chối (vd iPhone Safari) thì phủ kín cửa sổ bằng CSS (`fallback`). Thoát bằng Esc ở cả 2 cách — `active` bám theo sự
 * kiện của trình duyệt nên luôn đúng.
 */
export function useFullscreen<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [native, setNative] = React.useState(false);
  const [fallback, setFallback] = React.useState(false);

  React.useEffect(() => {
    const sync = () => setNative(!!ref.current && document.fullscreenElement === ref.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  React.useEffect(() => {
    if (!fallback) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFallback(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [fallback]);

  const toggle = React.useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    if (fallback) {
      setFallback(false);
      return;
    }
    const element = ref.current;
    if (!element?.requestFullscreen || !document.fullscreenEnabled) {
      setFallback(true);
      return;
    }
    element.requestFullscreen().catch(() => setFallback(true));
  }, [fallback]);

  return { ref, active: native || fallback, toggle };
}
