// Mục lục trong trang (VD A5): nhóm đang xem = nhóm CUỐI CÙNG có mép trên đã đi qua vạch `threshold` (tính từ mép trên
// vùng cuộn). Cuộn chạm đáy thì chọn nhóm cuối — nhóm cuối thường ngắn, không bao giờ chạm được vạch.

export interface SectionTop {
  id: string;
  /** Khoảng cách từ mép trên vùng cuộn tới mép trên nhóm (px, âm = đã cuộn qua). */
  top: number;
}

export function pickActiveSection(
  sections: readonly SectionTop[],
  threshold: number,
  atBottom: boolean,
): string | null {
  if (sections.length === 0) return null;
  if (atBottom) return sections[sections.length - 1]!.id;
  let active = sections[0]!.id;
  for (const section of sections) {
    if (section.top <= threshold) active = section.id;
  }
  return active;
}
