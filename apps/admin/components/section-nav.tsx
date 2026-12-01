'use client';

import { cn } from '@pho-minh/ui';

import { useScrollSpy } from '@/hooks/useScrollSpy';

// Mục lục dính bên trái cho trang dài nhiều nhóm (VD A5): mục đang xem sáng lên theo vị trí cuộn, bấm thì trượt mượt tới.
// Vạch đánh dấu là 1 thanh trượt dọc theo đường kẻ trái (chuyển vị trí bằng transform) thay vì nhảy cứng giữa các mục.
export function SectionNav({
  label,
  items,
}: {
  label: string;
  items: readonly { id: string; label: string }[];
}) {
  const { active, scrollTo } = useScrollSpy(items.map((item) => item.id));
  const index = Math.max(
    0,
    items.findIndex((item) => item.id === active),
  );
  return (
    <nav aria-label={label} className="hidden lg:sticky lg:top-0 lg:block">
      <div className="relative border-l border-stone-200">
        <span
          aria-hidden="true"
          className="bg-primary absolute -left-px top-0 h-9 w-0.5 rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translateY(${index * 2.25}rem)` }}
        />
        <ul className="flex flex-col">
          {items.map((item) => {
            const current = item.id === active;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={current ? 'location' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    scrollTo(item.id);
                  }}
                  className={cn(
                    'flex h-9 items-center px-3 text-sm',
                    current ? 'text-primary font-semibold' : 'text-stone-700 hover:text-stone-900',
                  )}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
