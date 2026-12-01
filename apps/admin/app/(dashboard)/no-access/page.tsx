import Link from 'next/link';

import { navItemForPath } from '@/lib/nav';

// Đích của middleware khi admin mở 1 trang (gõ URL / link cũ) mà tài khoản không có quyền.
export default async function NoAccessPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;
  const item = from ? navItemForPath(from) : undefined;
  return (
    <div className="mx-auto mt-16 flex max-w-md flex-col items-center gap-3 text-center">
      <h2 className="text-xl font-semibold text-stone-900">Bạn chưa có quyền mở trang này</h2>
      <p className="text-sm leading-relaxed text-stone-700">
        {item ? (
          <>
            Trang <span className="font-semibold text-stone-900">{item.name}</span> cần quyền mà tài
            khoản của bạn chưa được cấp.
          </>
        ) : (
          'Trang này cần quyền mà tài khoản của bạn chưa được cấp.'
        )}{' '}
        Nhờ Owner cấp thêm quyền ở màn Tài khoản &amp; phân quyền, rồi tải lại trang.
      </p>
      <Link
        href="/"
        className="bg-primary hover:bg-admin-wine-dark mt-2 rounded-lg px-4 py-2 text-sm font-semibold text-white"
      >
        Về trang tổng quan
      </Link>
    </div>
  );
}
