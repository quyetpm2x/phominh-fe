// Hậu quả của 1 thao tác, mỗi ý 1 dòng — đọc lướt nhanh hơn 1 đoạn văn trong hộp xác nhận.
export function ConsequenceList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-1 flex list-disc flex-col gap-1 pl-5 marker:text-stone-400">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
