'use client';

/** Nút phóng to / thu nhỏ toàn màn hình (biểu tượng + chữ). */
export function FullscreenButton({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className="border-input inline-flex flex-none items-center gap-1.5 rounded-lg border bg-white px-3 py-1.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 hover:text-stone-900"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d={
            active
              ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'
              : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'
          }
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {active ? 'Thu nhỏ' : 'Toàn màn hình'}
    </button>
  );
}
