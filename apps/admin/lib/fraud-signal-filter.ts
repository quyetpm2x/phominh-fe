// API trả cả danh sách 1 lần nên lọc tại chỗ.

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
  /** Tên hoặc SĐT tài khoản liên quan, không cần dấu, SĐT dạng nào cũng được. */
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

/** Ô tìm không phải chuỗi số (từ 3 chữ số) thì null. */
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

/** Dùng để đếm trên từng tab nhóm nên không lọc theo tab và loại đang chọn. */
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

export function countFraudGroups(
  signals: readonly SignalLike[],
  filter: FraudSignalFilter,
): Record<FraudGroupFilter, number> {
  return countByGroup(narrowSignals(signals, filter));
}

export function isFraudFilterNarrowed(filter: FraudSignalFilter): boolean {
  return filter.search !== '' || filter.type !== '' || filter.severity !== 'all';
}

export function fraudTypeOptions(group: FraudGroupFilter): { value: string; label: string }[] {
  const types = (Object.keys(FRAUD_RULES) as FraudSignalType[]).filter(
    (type) => group === 'all' || FRAUD_RULES[type].group === group,
  );
  return [
    { value: '', label: 'Mọi loại tín hiệu' },
    ...types.map((type) => ({ value: type, label: FRAUD_RULES[type].label })),
  ];
}

/** Loại đang chọn không thuộc nhóm mới thì bỏ chọn. */
export function withFraudGroup(
  filter: FraudSignalFilter,
  group: FraudGroupFilter,
): FraudSignalFilter {
  const keepType =
    filter.type !== '' && (group === 'all' || FRAUD_RULES[filter.type].group === group);
  return { ...filter, group, type: keepType ? filter.type : '' };
}
