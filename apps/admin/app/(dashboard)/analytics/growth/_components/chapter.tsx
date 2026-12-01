import type * as React from 'react';

export const CHAPTERS = [
  {
    id: 'tang-truong',
    label: 'Tăng trưởng & giữ chân',
    question: 'Có đang lớn lên và giữ được người không?',
  },
  {
    id: 'gan-bo',
    label: 'Gắn bó & cộng đồng',
    question: 'Người dùng có thành thói quen và tự tạo nội dung không?',
  },
  {
    id: 'chi-phi',
    label: 'Hiệu quả chi phí',
    question: 'Tiền thưởng và giới thiệu đổi lại được gì?',
  },
  {
    id: 'tuan-thu',
    label: 'Tuân thủ',
    question: 'Đã chạm ngưỡng phải xin Giấy phép mạng xã hội chưa?',
  },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]['id'];

/** 1 chương của trang: số thứ tự + tên + câu hỏi chương trả lời; các khối biểu đồ bên dưới. */
export function Chapter({ id, children }: { id: ChapterId; children: React.ReactNode }) {
  const index = CHAPTERS.findIndex((c) => c.id === id);
  const chapter = CHAPTERS[index]!;
  return (
    // scroll-mt-36: bấm mục lục thì tiêu đề chương nằm dưới thanh lọc dính (cao tới ~120px khi xuống 2 hàng).
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-36 flex-col gap-4">
      <header className="flex items-baseline gap-3 border-b border-stone-200 pb-2 pt-2">
        <span className="text-primary font-mono text-xs font-semibold">0{index + 1}</span>
        <div>
          <h2 id={`${id}-title`} className="text-base font-semibold text-stone-900">
            {chapter.label}
          </h2>
          <p className="text-xs text-stone-600">{chapter.question}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

/** Nhãn phạm vi cho khối KHÔNG theo bộ lọc tuần / tháng / khu ở thanh trên — tránh đọc nhầm số. */
export function ScopeTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600 ring-1 ring-inset ring-stone-200">
      {children}
    </span>
  );
}
