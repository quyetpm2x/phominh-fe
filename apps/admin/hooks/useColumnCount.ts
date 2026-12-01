'use client';

import * as React from 'react';

/** Mốc Tailwind: md (768px) → 2 cột, 2xl (1536px) → 3 cột. */
const QUERIES = ['(min-width: 1536px)', '(min-width: 768px)'] as const;

function currentCount(): number {
  if (typeof window === 'undefined') return 1;
  if (window.matchMedia(QUERIES[0]).matches) return 3;
  return window.matchMedia(QUERIES[1]).matches ? 2 : 1;
}

/** Số cột của lưới thẻ theo độ rộng màn hình, cập nhật khi đổi cỡ cửa sổ. */
export function useColumnCount(): number {
  const [count, setCount] = React.useState(1);
  React.useEffect(() => {
    const lists = QUERIES.map((q) => window.matchMedia(q));
    const update = () => setCount(currentCount());
    update();
    lists.forEach((list) => list.addEventListener('change', update));
    return () => lists.forEach((list) => list.removeEventListener('change', update));
  }, []);
  return count;
}
