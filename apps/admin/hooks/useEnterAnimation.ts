import * as React from 'react';

const ENTER: Keyframe[] = [
  { opacity: 0, transform: 'translateY(4px)' },
  { opacity: 1, transform: 'none' },
];

/**
 * Nội dung trong `ref` hiện dần + trượt rất nhẹ lên mỗi khi `key` đổi (sang trang / tab khác). Chạy bằng Web Animations
 * trên phần tử có sẵn — không dựng lại component con, không tải lại dữ liệu. Tôn trọng "giảm chuyển động" của hệ điều hành.
 */
export function useEnterAnimation(ref: React.RefObject<HTMLElement | null>, key: string) {
  React.useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animation = element.animate(ENTER, {
      duration: 320,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
    return () => animation.cancel();
  }, [ref, key]);
}
