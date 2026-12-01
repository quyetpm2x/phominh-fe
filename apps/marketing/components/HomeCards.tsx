// Thẻ/hàng dùng trong trang chủ (app/(pages)/page.tsx) — tách riêng để trang không vượt 250 dòng.

export function OldWayItem({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex gap-3">
      <span aria-hidden="true" className="h-[22px] w-[22px] flex-none rounded-[7px] bg-gray-400" />
      <div>
        <div className="text-[15px] font-semibold">{title}</div>
        <div className="mt-0.5 text-[13.5px] leading-[1.55] text-gray-800">{desc}</div>
      </div>
    </div>
  );
}

export function NewWayItem({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex gap-3">
      <span
        aria-hidden="true"
        className="bg-accent-soft-100 h-[22px] w-[22px] flex-none rounded-[7px]"
      />
      <div>
        <div className="text-[15px] font-semibold">{title}</div>
        <div className="mt-0.5 text-[13.5px] leading-[1.55] text-gray-800">{desc}</div>
      </div>
    </div>
  );
}

export function StepCard({ step, children }: { step: string; children: React.ReactNode }) {
  return (
    <div className="border-border to-background rounded-[20px] border bg-gradient-to-b from-white p-7 transition-[transform,box-shadow] hover:shadow-[0_16px_34px_rgba(32,36,43,.10)] motion-safe:hover:-translate-y-1">
      <div className="text-primary-darker font-mono text-[13px] font-semibold">{step}</div>
      {children}
    </div>
  );
}

export function TrustCard({
  dot,
  title,
  children,
}: {
  dot: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-border to-background rounded-[18px] border bg-gradient-to-b from-white p-6 transition-[transform,box-shadow] hover:shadow-[0_14px_30px_rgba(32,36,43,.10)] motion-safe:hover:-translate-y-1">
      <span aria-hidden="true" className={`block h-8 w-8 rounded-[10px] ${dot}`} />
      <h3 className="mt-4 text-[16.5px] font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-[1.6] text-gray-800 [text-wrap:pretty]">{children}</p>
    </div>
  );
}
