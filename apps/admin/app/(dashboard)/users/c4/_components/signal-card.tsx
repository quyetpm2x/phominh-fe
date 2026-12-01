'use client';

import * as React from 'react';

import { SignalDetailDialog, vnDateTime } from './signal-detail-dialog';

import { AdminUserButton } from '@/components/admin-user-button';
import { Pill } from '@/components/pill';
import type { FraudSignal } from '@/hooks/useFraudSignals';
import { FRAUD_GROUP_LABEL, fraudRule } from '@/lib/fraud-signal-rules';

const MAX_USERS = 12;

// 1 tín hiệu: loại + nhóm, tóm tắt, mô tả, các tài khoản liên quan theo TÊN (bấm tên mở hồ sơ). Bấm vào thẻ mở chi tiết
// đầy đủ (quy tắc + bảng mọi tài khoản). Tiêu đề là nút trải kín thẻ; nút tên nằm lớp trên nên vẫn bấm riêng được.
export function SignalCard({ signal: s }: { signal: FraudSignal }) {
  const rule = fraudRule(s.type);
  const [open, setOpen] = React.useState(false);
  const extra = s.relatedUsers.length - MAX_USERS;
  return (
    <article className="relative rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition-colors hover:border-stone-400">
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone={rule.tone}>{rule.label}</Pill>
        <span className="text-xs text-stone-600">{FRAUD_GROUP_LABEL[rule.group]}</span>
        <span className="flex-1" />
        <time className="text-xs tabular-nums text-stone-600" dateTime={s.detectedAt}>
          {vnDateTime(s.detectedAt)}
        </time>
      </div>
      <h3 className="mt-2.5 text-sm font-semibold text-stone-900">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-left after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:underline"
        >
          {s.summary}
        </button>
      </h3>
      <p className="mt-1 max-w-3xl text-sm leading-relaxed text-stone-700">{s.detail}</p>
      <div className="relative z-10 mt-3.5 flex flex-wrap items-center gap-2">
        {s.relatedUsers.slice(0, MAX_USERS).map((user) => (
          <AdminUserButton
            key={user.id}
            userId={user.id}
            className="max-w-48 truncate rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-800 hover:border-stone-400 hover:bg-white"
          >
            {user.name}
          </AdminUserButton>
        ))}
        {extra > 0 ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="text-primary text-xs font-semibold hover:underline"
          >
            + {extra} tài khoản khác
          </button>
        ) : null}
        <span className="ml-auto text-xs text-stone-600">Bấm thẻ để xem chi tiết</span>
      </div>
      {open ? <SignalDetailDialog signal={s} onClose={() => setOpen(false)} /> : null}
    </article>
  );
}
