import * as React from 'react';

/** Observer gắn vào vùng cuộn thực của modal, tải trước khi chạm đáy khoảng 360px. */
export function useUserPostAutoLoad(enabled: boolean, loadMore: () => Promise<void>) {
  const sentinel = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const element = sentinel.current;
    const root = element?.closest<HTMLElement>('[data-user-modal-scroll]');
    if (!element || !root || !enabled || typeof IntersectionObserver === 'undefined') return;
    let active = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (active && entries.some((entry) => entry.isIntersecting)) void loadMore();
      },
      { root, rootMargin: '0px 0px 360px 0px', threshold: 0 },
    );
    observer.observe(element);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [enabled, loadMore]);
  return sentinel;
}
