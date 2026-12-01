// Dải số liệu tóm tắt phía trên bảng (bảng sống / kỳ đã chốt).
export function BoardFacts({
  items,
}: {
  items: { label: string; value: string; hint?: string }[];
}) {
  return (
    <dl className="grid grid-cols-1 border-t border-stone-200 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="-ml-px -mt-px border-l border-t border-stone-200 px-5 py-4"
        >
          <dt className="text-sm text-stone-600">{item.label}</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-stone-900">
            {item.value}
          </dd>
          {item.hint ? <dd className="mt-0.5 text-xs text-stone-600">{item.hint}</dd> : null}
        </div>
      ))}
    </dl>
  );
}
