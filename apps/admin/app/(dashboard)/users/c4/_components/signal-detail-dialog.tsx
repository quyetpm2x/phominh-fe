'use client';

import { AdminDialog } from '@/components/admin-dialog';
import { AppAvatar } from '@/components/app-avatar';
import { Pill } from '@/components/pill';
import { useAdminUserModal } from '@/hooks/useAdminUserModal';
import type { FraudSignal, FraudSignalUser } from '@/hooks/useFraudSignals';
import { FRAUD_GROUP_LABEL, fraudRule } from '@/lib/fraud-signal-rules';
import { formatVnPhone } from '@/lib/user-list-format';

const STATUS: Record<NonNullable<FraudSignalUser['accountStatus']>, React.ReactNode> = {
  active: <span className="text-stone-600">Hoạt động</span>,
  restricted: <Pill tone="warn">Hạn chế</Pill>,
  banned: <Pill tone="bad">Đã khoá</Pill>,
};

export const vnDateTime = (value: string) =>
  new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

const vnDate = (value: string) =>
  new Date(value).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

// Chi tiết 1 tín hiệu C4: vì sao bị gắn cờ (quy tắc), lúc nào, và bảng MỌI tài khoản liên quan — tên, SĐT, ngày tham gia,
// số người tin tưởng, trạng thái. Bấm 1 dòng mở hồ sơ để xử lý (hạn chế / khoá ở đó).
export function SignalDetailDialog({
  signal: s,
  onClose,
}: {
  signal: FraudSignal;
  onClose: () => void;
}) {
  const rule = fraudRule(s.type);
  return (
    <AdminDialog title={s.summary} onClose={onClose} className="max-w-3xl">
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone={rule.tone}>{rule.label}</Pill>
        <span className="text-xs text-stone-600">
          {FRAUD_GROUP_LABEL[rule.group]} · ghi nhận lúc {vnDateTime(s.detectedAt)}
        </span>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-stone-800">{s.detail}</p>
      <div className="bg-stone-25 mt-3 rounded-lg border border-stone-200 px-3.5 py-2.5 text-xs leading-relaxed text-stone-700">
        <span className="font-semibold text-stone-900">Quy tắc: </span>
        {rule.rule} Đây chỉ là cờ tham khảo — mở hồ sơ từng người để xem rồi tự quyết.
      </div>
      <h3 className="mb-2 mt-5 text-sm font-semibold text-stone-900">
        {s.relatedUsers.length.toLocaleString('vi-VN')} tài khoản liên quan
      </h3>
      <RelatedUsers users={s.relatedUsers} />
    </AdminDialog>
  );
}

function RelatedUsers({ users }: { users: FraudSignalUser[] }) {
  const openUser = useAdminUserModal();
  return (
    <div className="max-h-[50dvh] overflow-auto rounded-lg border border-stone-200">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="bg-stone-25 sticky top-0 border-b border-stone-200 text-xs text-stone-600">
          <tr>
            <th className="px-3.5 py-2 font-semibold">Người dùng</th>
            <th className="px-3.5 py-2 font-semibold">Số điện thoại</th>
            <th className="px-3.5 py-2 font-semibold">Tham gia</th>
            <th className="px-3.5 py-2 text-right font-semibold">Người tin tưởng</th>
            <th className="px-3.5 py-2 font-semibold">Trạng thái</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 tabular-nums">
          {users.map((user) => (
            <tr key={user.id} className={user.deleted ? 'text-stone-500' : 'hover:bg-stone-25'}>
              <td className="px-3.5 py-2">
                {user.deleted ? (
                  <span className="italic">{user.name}</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => openUser(user.id)}
                    title={`Mở hồ sơ ${user.name}`}
                    className="group flex max-w-56 items-center gap-2.5 text-left"
                  >
                    <AppAvatar name={user.name} size={26} />
                    <span className="truncate font-medium text-stone-900 group-hover:underline">
                      {user.name}
                    </span>
                  </button>
                )}
              </td>
              <td className="whitespace-nowrap px-3.5 py-2 text-stone-700">
                {user.phoneNumber ? formatVnPhone(user.phoneNumber) : '—'}
              </td>
              <td className="whitespace-nowrap px-3.5 py-2 text-stone-700">
                {user.createdAt ? vnDate(user.createdAt) : '—'}
              </td>
              <td className="px-3.5 py-2 text-right text-stone-900">
                {user.deleted ? '—' : user.trusters.toLocaleString('vi-VN')}
              </td>
              <td className="px-3.5 py-2 text-xs">
                {user.accountStatus ? STATUS[user.accountStatus] : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
