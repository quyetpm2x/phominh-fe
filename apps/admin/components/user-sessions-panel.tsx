'use client';

import * as React from 'react';

import { AdminError } from '@/components/admin-error';
import { AdminSkeleton, SkeletonBlock } from '@/components/admin-loading';
import { HideReasonDialog } from '@/components/hide-reason-dialog';
import { useAdminResource } from '@/hooks/useAdminResource';
import { useReasonedDelete } from '@/hooks/useReasonedDelete';
import { useOnUserChanged } from '@/hooks/useUserAction';

interface UserSession {
  id: string;
  createdAt: string;
  expiresAt: string;
  kind: 'session' | 'quick_login';
}

const KIND_LABEL = { session: 'Phiên đăng nhập', quick_login: 'Đăng nhập nhanh (7 ngày)' } as const;
const time = (value: string) =>
  new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
/** Đích thu hồi: 1 phiên, hoặc tất cả. */
type Target = { kind: 'one'; session: UserSession } | { kind: 'all' };

// Phiên còn hiệu lực của 1 người (tab trong modal hồ sơ): thu hồi từng phiên hoặc tất cả, mỗi lần hỏi lý do riêng, ghi
// nhật ký thao tác (A4). Thu hồi xong máy đó dùng tiếp được tới khi access token hết hạn (tối đa 30 phút).
export function UserSessionsPanel({ userId }: { userId: string }) {
  const base = `/api/admin/users/${userId}/sessions`;
  const { data, error, reload } = useAdminResource<UserSession[]>(base);
  const [target, setTarget] = React.useState<Target | null>(null);
  const { running, error: actionError, remove } = useReasonedDelete(reload);
  useOnUserChanged(userId, () => void reload());
  const count = data?.length ?? 0;
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        {data ? (
          <p className="text-sm text-stone-600">
            <span className="font-semibold text-stone-900">{count}</span> phiên còn hiệu lực
          </p>
        ) : error ? null : (
          <SkeletonBlock label="" className="h-5 w-40" />
        )}
        {count ? (
          <button
            type="button"
            onClick={() => setTarget({ kind: 'all' })}
            className="border-admin-red/40 text-admin-red-text hover:bg-admin-red/5 rounded-lg border bg-white px-3 py-1.5 text-sm font-semibold"
          >
            Thu hồi tất cả
          </button>
        ) : null}
      </div>
      <AdminError message={error ?? actionError} />
      {!data && !error ? <AdminSkeleton rows={3} compact /> : null}
      {data ? (
        <SessionList sessions={data} onRevoke={(session) => setTarget({ kind: 'one', session })} />
      ) : null}
      {target ? (
        <RevokeDialog
          target={target}
          count={count}
          loading={running}
          onConfirm={(reason) =>
            remove(target.kind === 'all' ? base : `${base}/${target.session.id}`, reason)
          }
          onClose={() => setTarget(null)}
        />
      ) : null}
    </section>
  );
}

function SessionList(props: { sessions: UserSession[]; onRevoke: (session: UserSession) => void }) {
  if (props.sessions.length === 0)
    return <p className="text-sm text-stone-600">Không có phiên nào còn hiệu lực.</p>;
  return (
    <ul className="divide-y divide-stone-100 rounded-xl border border-stone-200 bg-white">
      {props.sessions.map((session) => (
        <li key={session.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
          <div className="min-w-0 flex-1">
            <p className="font-medium text-stone-900">{KIND_LABEL[session.kind]}</p>
            <p className="text-xs text-stone-600">
              Cấp {time(session.createdAt)} · hết hạn {time(session.expiresAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => props.onRevoke(session)}
            className="text-admin-red-text hover:bg-admin-red/5 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
          >
            Thu hồi
          </button>
        </li>
      ))}
    </ul>
  );
}

function RevokeDialog(props: {
  target: Target;
  count: number;
  loading: boolean;
  onConfirm: (reason: string) => Promise<boolean>;
  onClose: () => void;
}) {
  const all = props.target.kind === 'all';
  return (
    <HideReasonDialog
      title={all ? 'Thu hồi mọi phiên đăng nhập?' : 'Thu hồi phiên này?'}
      description={[
        all
          ? `Thu hồi ${props.count} phiên, người dùng phải đăng nhập lại trên mọi máy.`
          : 'Máy dùng phiên này phải đăng nhập lại.',
        'Máy đang mở app dùng tiếp được tối đa 30 phút (tới khi token hiện tại hết hạn).',
      ]}
      confirmLabel={all ? 'Thu hồi tất cả' : 'Thu hồi'}
      loading={props.loading}
      onConfirm={props.onConfirm}
      onClose={props.onClose}
    />
  );
}
