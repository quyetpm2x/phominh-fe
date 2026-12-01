import * as React from 'react';

import { userPostWindow } from '@/lib/user-post-window';

export function useUserPostWindow(count: number) {
  const list = React.useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = React.useState({ offset: 0, height: 800 });
  React.useEffect(() => {
    const element = list.current;
    const root = element?.closest<HTMLElement>('[data-user-modal-scroll]');
    if (!element || !root) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setViewport({
          offset: Math.max(
            0,
            root.getBoundingClientRect().top - element.getBoundingClientRect().top,
          ),
          height: root.clientHeight,
        }),
      );
    };
    const resize = new ResizeObserver(update);
    resize.observe(root);
    resize.observe(element);
    root.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      resize.disconnect();
      root.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      cancelAnimationFrame(frame);
    };
  }, []);
  return {
    list,
    // Danh sách 1 cột ở mọi độ rộng, dễ quét hơn lưới thẻ.
    ...userPostWindow({ count, columns: 1, offset: viewport.offset, viewport: viewport.height }),
  };
}
