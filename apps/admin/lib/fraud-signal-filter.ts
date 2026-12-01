// Lọc tại chỗ danh sách tín hiệu gian lận C4 (API trả cả danh sách 1 lần): tab nhóm, ô tìm theo tên / SĐT người liên
// quan, loại tín hiệu, mức độ. Hàm thuần — test chạy thẳng bằng node --test.

import {
  FRAUD_RULES,
  countByGroup,
  filterByGroup,
  fraudRule,
  type FraudGroupFilter,
  type FraudSignalType,
} from './fraud-signal-rules.ts';
import { foldText } from './select-nav.ts';

/** Mức độ theo màu thẻ: đỏ = nghiêm trọng, vàng = cần để ý. */
export type FraudSeverityFilter = 'all' | 'bad' | 'warn';

export interface FraudSignalFilter {
  group: FraudGroupFilter;
  /** Tên hoặc SĐT của 1 tài khoản liên quan (không cần gõ dấu, SĐT dạng nào cũng được). */
  search: string;
  /** '' = mọi loại. */
  type: FraudSignalType | '';
  severity: FraudSeverityFilter;
}

export const EMPTY_FRAUD_FILTER: FraudSignalFilter = {
  group: 'all',
  search: '',
  type: '',
  severity: 'all',
};

interface SignalLike {
  type: string;
  relatedUsers: readonly { name: string; phoneNumber: string | null }[];
}

/** "0901 234 567", "+84901234567" → "0901234567"; ô tìm không phải chuỗi số (≥ 3 chữ số) → null. */
function phoneDigits(text: string): string | null {
  const digits = text.replace(/[\s.\-()]/g, '').replace(/^\+?84/, '0');
  return /^\d{3,}$/.test(digits) ? digits : null;
}

function matchesSearch(signal: SignalLike, search: string): boolean {
  const text = foldText(search.trim());
  if (!text) return true;
  const phone = phoneDigits(search);
  return signal.relatedUsers.some(
    (user) =>
      foldText(user.name).includes(text) ||
      (phone !== null &&
        user.phoneNumber !== null &&
        (phoneDigits(user.phoneNumber) ?? '').includes(phone)),
  );
}

/** Lọc theo ô tìm + mức độ — dùng để đếm số trên từng tab nhóm (đếm không theo tab / loại đang chọn). */
function narrowSignals<T extends SignalLike>(
  signals: readonly T[],
  filter: FraudSignalFilter,
): T[] {
  return signals.filter(
    (signal) =>
      (filter.severity === 'all' || fraudRule(signal.type).tone === filter.severity) &&
      matchesSearch(signal, filter.search),
  );
}

export function filterFraudSignals<T extends SignalLike>(
  signals: readonly T[],
  filter: FraudSignalFilter,
): T[] {
  const inGroup = filterByGroup(narrowSignals(signals, filter), filter.group);
  return filter.type ? inGroup.filter((signal) => signal.type === filter.type) : inGroup;
}

/** Số tín hiệu từng tab nhóm, theo ô tìm + mức độ đang chọn. */
export function countFraudGroups(
  signals: readonly SignalLike[],
  filter: FraudSignalFilter,
): Record<FraudGroupFilter, number> {
  return countByGroup(narrowSignals(signals, filter));
}

/** Đang thu hẹp ngoài tab nhóm (hiện "Xoá bộ lọc", đổi câu báo trống). */
export function isFraudFilterNarrowed(filter: FraudSignalFilter): boolean {
  return filter.search !== '' || filter.type !== '' || filter.severity !== 'all';
}

/** Lựa chọn loại tín hiệu thuộc nhóm đang xem (tab "Tất cả" = cả 14 loại). */
export function fraudTypeOptions(group: FraudGroupFilter): { value: string; label: string }[] {
  const types = (Object.keys(FRAUD_RULES) as FraudSignalType[]).filter(
    (type) => group === 'all' || FRAUD_RULES[type].group === group,
  );
  return [
    { value: '', label: 'Mọi loại tín hiệu' },
    ...types.map((type) => ({ value: type, label: FRAUD_RULES[type].label })),
  ];
}

/** Đổi tab nhóm: loại đang chọn không thuộc nhóm mới thì bỏ chọn loại. */
export function withFraudGroup(
  filter: FraudSignalFilter,
  group: FraudGroupFilter,
): FraudSignalFilter {
  const keepType =
    filter.type !== '' && (group === 'all' || FRAUD_RULES[filter.type].group === group);
  return { ...filter, group, type: keepType ? filter.type : '' };
}
