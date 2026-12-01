'use client';

export function PrintButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={className}>
      In hoặc lưu PDF
    </button>
  );
}
