'use client';

import { cn } from '@pho-minh/ui';

import { useCopyFeedback } from '@/hooks/useCopyFeedback';
import { shortId } from '@/lib/action-log-format';

export function IdChip({ label, id }: { label: string; id: string }) {
  const { copied, copy } = useCopyFeedback();
  return (
    <button
      type="button"
      title={`${id} — bấm để sao chép`}
      aria-label={`Sao chép mã ${label.toLowerCase()} ${id}`}
      onClick={() => void copy(id)}
      className="group inline-flex items-center gap-1.5 rounded-lg bg-stone-50 px-2 py-1 text-xs ring-1 ring-inset ring-stone-200 transition-colors hover:bg-white hover:ring-stone-300 focus-visible:bg-white"
    >
      <span className="text-stone-600">{label}</span>
      <span className="font-mono text-[0.8rem] text-stone-900">{shortId(id).replace('…', '')}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          'size-3.5 transition-colors',
          copied ? 'text-admin-green' : 'text-stone-400 group-hover:text-stone-700',
        )}
      >
        {copied ? (
          <path d="m3.5 8.5 3 3 6-7" />
        ) : (
          <>
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
            <path d="M10.5 3.5v-.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5" />
          </>
        )}
      </svg>
    </button>
  );
}

export function IdGroup({
  items,
  className,
}: {
  items: readonly { label: string; id: string }[];
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {items.map((item) => (
        <IdChip key={item.label} label={item.label} id={item.id} />
      ))}
    </div>
  );
}
