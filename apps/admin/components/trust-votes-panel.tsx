'use client';

import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, SkeletonBlock } from '@/components/admin-loading';
import { HideReasonDialog } from '@/components/hide-reason-dialog';
import { useAdminResource } from '@/hooks/useAdminResource';
import { useReasonedDelete } from '@/hooks/useReasonedDelete';
import { useOnUserChanged } from '@/hooks/useUserAction';
import { formatVnPhone } from '@/lib/user-list-format';

interface TrustVote {
  id: string;
  createdAt: string;
  revokedAt: string | null;
  voter: { id: string; realName: string | null; phoneNumber: string; createdAt: string };
}

const date = (value: string) =>
  new Date(value).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
const DAY_MS = 86_400_000;

// Phiếu tin tưởng 1 người nhận được (tab trong modal hồ sơ). Huỷ phiếu = rút hộ người bỏ phiếu, số người tin tưởng và
// bảng thưởng trừ theo; mỗi lần huỷ hỏi lý do riêng, ghi nhật ký thao tác (A4). Tài khoản bỏ phiếu mới tạo (< 7 ngày
// trước lúc bỏ phiếu) được đánh dấu — dấu hiệu hay gặp của phiếu ảo.
export function TrustVotesPanel({ userId }: { userId: string }) {
  const { data, error, reload } = useAdminResource<TrustVote[]>(
    `/api/admin/users/${userId}/trust-votes`,
  );
  const [target, setTarget] = React.useState<TrustVote | null>(null);
  const { running, error: actionError, remove } = useReasonedDelete(reload);
  useOnUserChanged(userId, () => void reload());
  const active = data?.filter((vote) => !vote.revokedAt).length ?? 0;
  return (
    <section className="flex flex-col gap-3">
      {data ? (
        <p className="text-sm text-stone-600">
          <span className="font-semibold text-stone-900">{active}</span> phiếu đang tính
          {data.length > active ? ` · ${data.length - active} phiếu đã rút / bị huỷ` : ''}
        </p>
      ) : error ? null : (
        <SkeletonBlock label="" className="h-5 w-40" />
      )}
      <AdminError message={error ?? actionError} />
      {!data && !error ? <AdminSkeleton rows={3} compact /> : null}
      {data?.length === 0 ? (
        <p className="text-sm text-stone-600">Chưa có ai tin tưởng người này.</p>
      ) : null}
      {data?.length ? (
        <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200 bg-white">
          {data.map((vote) => (
            <VoteRow key={vote.id} vote={vote} onRevoke={() => setTarget(vote)} />
          ))}
        </ul>
      ) : null}
      {target ? (
        <HideReasonDialog
          title={`Huỷ phiếu tin tưởng của ${target.voter.realName ?? formatVnPhone(target.voter.phoneNumber)}?`}
          description={[
            'Số người tin tưởng và điểm xếp hạng của người này trừ theo.',
            'Lý do lưu ở nhật ký thao tác.',
          ]}
          confirmLabel="Huỷ phiếu"
          loading={running}
          onConfirm={(reason) => remove(`/api/admin/trust-votes/${target.id}`, reason)}
          onClose={() => setTarget(null)}
        />
      ) : null}
    </section>
  );
}

function VoteRow({ vote, onRevoke }: { vote: TrustVote; onRevoke: () => void }) {
  const fresh =
    new Date(vote.createdAt).getTime() - new Date(vote.voter.createdAt).getTime() < 7 * DAY_MS;
  return (
    <li className="flex items-center gap-3 px-4 py-2.5 text-sm">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2">
          <span className="font-medium text-stone-900">
            {vote.voter.realName ?? 'Chưa đặt tên'}
          </span>
          <span className="tabular-nums text-stone-600">
            {formatVnPhone(vote.voter.phoneNumber)}
          </span>
          {fresh ? (
            <span className="bg-admin-amber/15 rounded px-1.5 py-0.5 text-xs font-medium text-stone-900">
              Tài khoản mới
            </span>
          ) : null}
        </p>
        <p className="text-xs text-stone-600">
          Bỏ phiếu {date(vote.createdAt)} · tài khoản tạo {date(vote.voter.createdAt)}
        </p>
      </div>
      {vote.revokedAt ? (
        <span className="text-xs text-stone-600">Đã rút {date(vote.revokedAt)}</span>
      ) : (
        <button
          type="button"
          onClick={onRevoke}
          className="text-admin-red-text hover:bg-admin-red/5 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
        >
          Huỷ phiếu
        </button>
      )}
    </li>
  );
}
