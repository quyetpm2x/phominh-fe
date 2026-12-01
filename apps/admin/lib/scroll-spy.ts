// Nhóm đang xem là nhóm cuối có mép trên đã qua vạch `threshold`. Cuộn chạm đáy thì chọn nhóm cuối,
// vì nhóm cuối thường ngắn, không bao giờ chạm được vạch.

export interface SectionTop {
  id: string;
  /** Từ mép trên vùng cuộn tới mép trên nhóm (px, âm = đã cuộn qua). */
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
