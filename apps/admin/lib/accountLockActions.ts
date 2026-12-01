// Không import gì để node --test nạp trực tiếp được.
export type AccountStatus = 'active' | 'banned' | 'restricted';

export interface LockAction {
  label: string;
  status: AccountStatus;
  /** Số ngày tính từ lúc bấm. */
  restrictDays?: number;
  needsReason: boolean;
  danger?: boolean;
}

function restrictActions(prefix: string): LockAction[] {
  return [7, 30].map((days) => ({
    label: `${prefix} ${days} ngày`,
    status: 'restricted',
    restrictDays: days,
    needsReason: true,
  }));
}

const BAN: LockAction = {
  label: 'Khoá vĩnh viễn',
  status: 'banned',
  needsReason: true,
  danger: true,
};
const REOPEN: LockAction = { label: 'Mở lại', status: 'active', needsReason: false };

export function lockActions(status: AccountStatus): LockAction[] {
  if (status === 'banned') return [REOPEN];
  if (status === 'restricted') return [...restrictActions('Đổi thành hạn chế'), BAN, REOPEN];
  return [...restrictActions('Hạn chế'), BAN];
}
