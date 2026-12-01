'use client';

import * as React from 'react';

// Tự tìm tab đang chọn qua aria-current / aria-selected / aria-pressed nên đổi tab không cần báo gì thêm.
// Thanh tab cần `relative`; chưa đo xong thì viền tĩnh của tab vẫn hiện.

const ACTIVE = ['aria-current="page"', 'aria-selected="true"', 'aria-pressed="true"']
  .flatMap((attr) => [`:scope > [${attr}]`, `:scope > * > [${attr}]`])
  .join(', ');

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Đo lại khi đổi tab (thuộc tính aria) hoặc đổi kích thước. */
function useActiveTabBox(
  ref: React.RefObject<HTMLElement | null>,
  variant: 'underline' | 'pill',
): Box | null {
  const [box, setBox] = React.useState<Box | null>(null);
  React.useLayoutEffect(() => {
    const container = ref.current?.parentElement;
    if (!container) return;
    container.toggleAttribute('data-tab-pill', variant === 'pill');
    const measure = () => {
      const active = container.querySelector<HTMLElement>(ACTIVE);
      container.toggleAttribute('data-tab-indicator', active !== null);
      setBox(
        active
          ? {
              x: active.offsetLeft,
              y: active.offsetTop,
              w: active.offsetWidth,
              h: active.offsetHeight,
            }
          : null,
      );
    };
    measure();
    const mutations = new MutationObserver(measure);
    mutations.observe(container, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-current', 'aria-selected', 'aria-pressed', 'class'],
    });
    const resize = new ResizeObserver(measure);
    resize.observe(container);
    return () => {
      mutations.disconnect();
      resize.disconnect();
      container.removeAttribute('data-tab-indicator');
      container.removeAttribute('data-tab-pill');
    };
  }, [ref, variant]);

  return box;
}

export function TabIndicator({ variant = 'underline' }: { variant?: 'underline' | 'pill' }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const box = useActiveTabBox(ref, variant);
  // Lần đặt đầu không trượt để gạch không bay từ góc trái vào.
  const [animate, setAnimate] = React.useState(false);

  React.useEffect(() => {
    if (!box || animate) return;
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, [box, animate]);

  const style: React.CSSProperties = box
    ? variant === 'pill'
      ? { transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h }
      : { transform: `translateX(${box.x}px)`, width: box.w }
    : { opacity: 0 };
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-animate={animate || undefined}
      style={style}
      className={
        variant === 'pill'
          ? 'admin-tab-indicator pointer-events-none absolute left-0 top-0 rounded-lg bg-white shadow-sm'
          : 'admin-tab-indicator bg-primary pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full'
      }
    />
  );
}
