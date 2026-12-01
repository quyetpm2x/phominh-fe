// Danh mục tín hiệu gian lận C4: tên, mức độ, nhóm và quy tắc phát hiện (khớp backend
// src/modules/moderation/fraud-signals/*). Đổi ngưỡng ở backend thì sửa câu quy tắc ở đây.
import type { Tone } from './types';

export type FraudSignalType =
  | 'account_creation_burst'
  | 'duplicate_bank_account'
  | 'trust_vote_burst'
  | 'like_concentration'
  | 'referral_burst'
  | 'self_referral'
  | 'sequential_phone_numbers'
  | 'new_account_payout'
  | 'bank_link_rejected'
  | 'report_brigade'
  | 'shared_device'
  | 'shared_ip_interaction'
  | 'mock_location_attempts'
  | 'comment_attack';

export type FraudGroup = 'money' | 'account' | 'engagement';

export const FRAUD_GROUP_LABEL: Record<FraudGroup, string> = {
  money: 'Tiền thưởng',
  account: 'Tài khoản',
  engagement: 'Tương tác',
};

export interface FraudRule {
  label: string;
  tone: Tone;
  group: FraudGroup;
  rule: string;
}

export const FRAUD_RULES: Record<FraudSignalType, FraudRule> = {
  duplicate_bank_account: {
    label: 'Trùng tài khoản ngân hàng',
    tone: 'bad',
    group: 'money',
    rule: '1 số tài khoản ngân hàng gắn với từ 2 tài khoản Phố Mình trở lên.',
  },
  self_referral: {
    label: 'Tự giới thiệu chính mình',
    tone: 'bad',
    group: 'money',
    rule: 'Người mời và người được mời có tài khoản ngân hàng cùng số hoặc cùng tên chủ tài khoản.',
  },
  referral_burst: {
    label: 'Nuôi mã giới thiệu',
    tone: 'bad',
    group: 'money',
    rule: '1 mã giới thiệu được nhập từ 20 lần trở lên trong 1 ngày (30 ngày gần nhất).',
  },
  new_account_payout: {
    label: 'Tài khoản mới rút tiền',
    tone: 'warn',
    group: 'money',
    rule: 'Gửi yêu cầu rút tiền khi tài khoản chưa đủ 14 ngày tuổi (30 ngày gần nhất).',
  },
  bank_link_rejected: {
    label: 'Bị từ chối ngân hàng nhiều lần',
    tone: 'warn',
    group: 'money',
    rule: 'Bị admin từ chối liên kết ngân hàng từ 2 lần trở lên trong 90 ngày.',
  },
  account_creation_burst: {
    label: 'Tạo tài khoản dồn dập',
    tone: 'warn',
    group: 'account',
    rule: 'Từ 5 tài khoản mới trong cùng 10 phút (7 ngày gần nhất).',
  },
  sequential_phone_numbers: {
    label: 'Số điện thoại liền nhau',
    tone: 'warn',
    group: 'account',
    rule: 'Từ 3 tài khoản có số điện thoại liền nhau, đăng ký cách nhau không quá 1 ngày (sim ảo theo lô).',
  },
  shared_device: {
    label: 'Nhiều tài khoản cùng 1 máy',
    tone: 'warn',
    group: 'account',
    rule: 'Cùng 1 bản cài app đăng nhập từ 2 tài khoản trở lên trong 30 ngày.',
  },
  shared_ip_interaction: {
    label: 'Cùng IP, tương tác qua lại',
    tone: 'warn',
    group: 'account',
    rule: '2 tài khoản mở app từ cùng IP trong 7 ngày và đã tin tưởng / thả tym cho nhau. Bỏ qua IP có hơn 20 người dùng chung (mạng di động, wifi công cộng).',
  },
  trust_vote_burst: {
    label: 'Phiếu tin tưởng dồn dập',
    tone: 'warn',
    group: 'engagement',
    rule: '1 người nhận từ 10 phiếu tin tưởng trở lên trong 1 giờ (7 ngày gần nhất).',
  },
  like_concentration: {
    label: 'Tym từ 1 nhóm nhỏ',
    tone: 'warn',
    group: 'engagement',
    rule: 'Trên 70% lượt tym vào bài của 1 người đến từ không quá 3 tài khoản, khi có từ 20 lượt tym trở lên (30 ngày).',
  },
  report_brigade: {
    label: 'Báo cáo hội đồng',
    tone: 'warn',
    group: 'engagement',
    rule: '1 người bị từ 5 báo cáo trở lên trong 1 giờ, quá nửa từ tài khoản dưới 7 ngày tuổi.',
  },
  mock_location_attempts: {
    label: 'Cố dùng GPS giả',
    tone: 'warn',
    group: 'engagement',
    rule: 'Từ 3 lần đăng bài bị chặn vì máy báo vị trí giả trong 7 ngày.',
  },
  comment_attack: {
    label: 'Tấn công bình luận',
    tone: 'bad',
    group: 'engagement',
    rule: 'Từ 5 bình luận xấu (bị báo cáo hoặc có từ xúc phạm) dồn vào 1 bài trong 10 phút, từ ít nhất 3 tài khoản.',
  },
};

/** Loại lạ (backend thêm bộ dò mới mà admin chưa cập nhật) vẫn hiện được. */
export function fraudRule(type: string): FraudRule {
  return (
    FRAUD_RULES[type as FraudSignalType] ?? {
      label: type,
      tone: 'neutral',
      group: 'account',
      rule: '',
    }
  );
}

export type FraudGroupFilter = FraudGroup | 'all';

export function countByGroup(
  signals: readonly { type: string }[],
): Record<FraudGroupFilter, number> {
  const counts: Record<FraudGroupFilter, number> = {
    all: signals.length,
    money: 0,
    account: 0,
    engagement: 0,
  };
  for (const signal of signals) counts[fraudRule(signal.type).group] += 1;
  return counts;
}

export function filterByGroup<T extends { type: string }>(
  signals: readonly T[],
  group: FraudGroupFilter,
): T[] {
  return group === 'all' ? [...signals] : signals.filter((s) => fraudRule(s.type).group === group);
}
