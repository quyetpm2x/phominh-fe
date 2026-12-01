'use client';

/** Toạ độ ngang trong khung có lề trục y 2.25rem (pl-9 của LineChart): x là % của vùng vẽ. */
const left = (x: number) => `calc(2.25rem + (100% - 2.25rem) * ${x / 100})`;

/** 1 vạch dọc xuyên cả chồng biểu đồ (trừ hàng nhãn ngày ở đáy). */
export function SharedCrosshair({ x }: { x: number }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-6 top-6 w-px bg-stone-300"
      style={{ left: left(x) }}
    />
  );
}

/** 1 bong bóng cho cả chồng, đặt cạnh vạch dọc (lật sang trái khi vạch đã quá nửa khung để không tràn mép). */
export function SharedTooltip({ x, title, lines }: { x: number; title: string; lines: string[] }) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute top-6 z-10 whitespace-nowrap rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs shadow-md"
      style={{
        left: left(x),
        transform: x > 55 ? 'translateX(calc(-100% - 0.75rem))' : 'translateX(0.75rem)',
      }}
    >
      <div className="font-semibold text-stone-900">{title}</div>
      {lines.map((line) => (
        <div key={line} className="tabular-nums text-stone-700">
          {line}
        </div>
      ))}
    </div>
  );
}
