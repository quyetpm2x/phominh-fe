// Khối danh sách nhãn → giá trị có tiêu đề (hồ sơ người dùng: Thông tin, Hoạt động 30 ngày).
export function FactList({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="rounded-xl border border-stone-200 p-4">
      <h3 className="mb-2 text-sm font-semibold text-stone-900">{title}</h3>
      <dl className="divide-y divide-stone-100 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[9rem_minmax(0,1fr)] gap-3 py-2">
            <dt className="text-stone-600">{label}</dt>
            <dd className="break-words text-stone-900">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
