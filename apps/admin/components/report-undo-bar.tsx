'use client';

// Dải báo kết quả nổi ở đáy màn hình kèm "Hoàn tác" (tự ẩn sau 10 giây — xem useReportDecisions).
export function ReportUndoBar(props: { text: string; onUndo: () => void; onClose: () => void }) {
  return (
    <div
      role="status"
      className="admin-modal-in fixed inset-x-0 bottom-6 z-40 mx-auto flex w-fit max-w-[calc(100vw-32px)] items-center gap-4 rounded-xl bg-stone-900 py-2.5 pl-4 pr-2 text-sm text-white shadow-lg"
    >
      <span>{props.text}</span>
      <button
        type="button"
        onClick={props.onUndo}
        className="rounded-lg px-3 py-1.5 font-semibold text-[#FFB3C9] hover:bg-white/10"
      >
        Hoàn tác
      </button>
      <button
        type="button"
        onClick={props.onClose}
        aria-label="Đóng"
        className="grid size-8 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          className="size-3.5"
        >
          <path d="m4 4 8 8M12 4l-8 8" />
        </svg>
      </button>
    </div>
  );
}
