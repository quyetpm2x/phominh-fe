/** Biểu tượng khung có cột trái + mũi tên: 'close' = thu sidebar vào (‹), 'open' = mở ra (›). */
export function PanelIcon({ direction }: { direction: 'open' | 'close' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 flex-none">
      <rect
        x="1.75"
        y="2.75"
        width="12.5"
        height="10.5"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M5.5 3v10" stroke="currentColor" strokeWidth="1.4" />
      <path
        d={direction === 'close' ? 'M10.5 6 8.5 8l2 2' : 'M8.5 6l2 2-2 2'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
