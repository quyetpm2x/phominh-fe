import * as React from 'react';

/** Chiều rộng thật (px) của 1 phần tử, cập nhật khi đổi cỡ — để vẽ SVG đúng pixel (cột không bị kéo giãn). */
export function useElementWidth<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}
