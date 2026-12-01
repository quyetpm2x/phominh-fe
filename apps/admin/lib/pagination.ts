// Phân trang số kiểu "1 2 3 … 8 9 10". Thuần, không import gì — test chạy thẳng bằng node --test.

export type PageItem = number | 'gap';

/**
 * Các ô số cần hiện: luôn có trang đầu, trang cuối, trang hiện tại ± 1; gần 2 đầu thì hiện liền 5 trang.
 */
export function pageItems(page: number, totalPages: number): PageItem[] {
  const last = Math.max(1, totalPages);
  const current = clampPage(page, last);
  const keep = new Set([1, last, current - 1, current, current + 1]);
  if (current <= 4) [1, 2, 3, 4, 5].forEach((p) => keep.add(p));
  if (current >= last - 3) [0, 1, 2, 3, 4].forEach((d) => keep.add(last - d));
  const pages = [...keep].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
  const items: PageItem[] = [];
  pages.forEach((p, index) => {
    const prev = pages[index - 1];
    // Trống đúng 1 trang thì hiện luôn số đó — "…" không tiết kiệm được gì.
    if (prev !== undefined && p - prev === 2) items.push(p - 1);
    else if (prev !== undefined && p - prev > 2) items.push('gap');
    items.push(p);
  });
  return items;
}

export function clampPage(page: number, totalPages: number): number {
  return Math.min(Math.max(1, Math.trunc(page) || 1), Math.max(1, totalPages));
}

/** ?page= trên URL → số trang ≥ 1 (sai / thiếu / âm → 1). */
export function pageFromParam(raw: string | null | undefined): number {
  const value = Number(raw);
  return Number.isInteger(value) && value >= 1 ? value : 1;
}
