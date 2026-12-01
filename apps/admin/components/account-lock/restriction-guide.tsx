// Giải thích 3 mức xử lý tài khoản — để admin chọn đúng mức, khỏi phải nhớ "hạn chế" chặn những gì.
const LEVELS = [
  {
    title: 'Hạn chế',
    tone: 'bg-admin-amber',
    body: 'Không đăng bài, bình luận, nhắn tin hay tin tưởng người khác. Vẫn đăng nhập, xem và tym được. Tự hết khi tới hạn.',
  },
  {
    title: 'Khoá vĩnh viễn',
    tone: 'bg-admin-red',
    body: 'Đăng xuất ngay khỏi mọi thiết bị, không đăng nhập lại được (màn đăng nhập báo lý do) cho tới khi admin mở lại.',
  },
  {
    title: 'Mở lại',
    tone: 'bg-admin-green',
    body: 'Gỡ hạn chế / khoá ngay, dùng app bình thường.',
  },
];

export function RestrictionGuide() {
  return (
    <aside className="rounded-xl border border-stone-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-stone-900">Các mức xử lý</h2>
      <dl className="mt-3 flex flex-col gap-3">
        {LEVELS.map((level) => (
          <div key={level.title}>
            <dt className="flex items-center gap-2 text-sm font-medium text-stone-900">
              <span aria-hidden="true" className={`size-2 rounded-full ${level.tone}`} />
              {level.title}
            </dt>
            <dd className="mt-0.5 pl-4 text-sm leading-relaxed text-stone-700">{level.body}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 border-t border-stone-100 pt-3 text-xs leading-relaxed text-stone-600">
        Mỗi lần đổi, người dùng nhận thông báo (kèm lý do) và thao tác được ghi vào Nhật ký thao
        tác.
      </p>
    </aside>
  );
}
