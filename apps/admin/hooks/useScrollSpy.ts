import * as React from 'react';

import { pickActiveSection } from '@/lib/scroll-spy';

/** Vạch chọn nhóm: 96px dưới mép trên vùng cuộn (≈ chỗ mắt đọc khi vừa cuộn tới). */
const THRESHOLD_PX = 96;
const BOTTOM_SLACK_PX = 4;

// Theo dõi nhóm đang xem trong vùng cuộn chính của admin (#admin-main, không phải window). Đo lại mỗi khung hình khi cuộn
// hoặc đổi cỡ (gộp bằng requestAnimationFrame). `scrollTo` trượt mượt tới nhóm — bật giảm chuyển động thì nhảy thẳng.
export function useScrollSpy(ids: readonly string[], containerId = 'admin-main') {
  const [active, setActive] = React.useState<string | null>(ids[0] ?? null);
  const key = ids.join('|');
  // Đang trượt tới nhóm vừa bấm: giữ nguyên mục đó, không để vạch nhảy qua từng nhóm đi ngang.
  const locked = React.useRef(false);

  React.useEffect(() => {
    const container = document.getElementById(containerId);
    if (!container) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (locked.current) return;
      const top = container.getBoundingClientRect().top;
      const sections = key
        .split('|')
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null)
        .map((el) => ({ id: el.id, top: el.getBoundingClientRect().top - top }));
      const atBottom =
        container.scrollTop + container.clientHeight >= container.scrollHeight - BOTTOM_SLACK_PX;
      setActive(pickActiveSection(sections, THRESHOLD_PX, atBottom));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    container.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      container.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [key, containerId]);

  const scrollTo = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    locked.current = !still;
    const unlock = () => {
      locked.current = false;
    };
    document.getElementById(containerId)?.addEventListener('scrollend', unlock, { once: true });
    window.setTimeout(unlock, 1000); // trình duyệt chưa có sự kiện scrollend
    target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    // Giữ link chia sẻ được (#thuong…) mà không để trình duyệt tự nhảy giật.
    window.history.replaceState(null, '', `#${id}`);
    setActive(id);
  };

  return { active, scrollTo };
}
