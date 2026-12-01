import { foldText } from './select-nav.ts';

// Backend chỉ lưu mã ngân hàng theo Napas; danh mục phải khớp app mobile (features/wallet/bank/banks.ts).
const BANK_NAMES: Record<string, string> = {
  VCB: 'Vietcombank',
  TCB: 'Techcombank',
  MB: 'MB Bank',
  ICB: 'VietinBank',
  BIDV: 'BIDV',
  VBA: 'Agribank',
  ACB: 'ACB',
  STB: 'Sacombank',
  TPB: 'TPBank',
  VPB: 'VPBank',
};

export const bankName = (code: string) => BANK_NAMES[code.toUpperCase()] ?? code;

/** Nhóm 4 số để đối chiếu từng cụm với ngân hàng. */
export const groupAccountNumber = (value: string) =>
  value.replace(/\s+/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');

/** Khớp ADMIN_REVIEW_THRESHOLD ở backend (reward-payout.util.ts). */
export const MANUAL_REVIEW_AMOUNT = 2_000_000;

export function manualReviewReasons(item: { amount: number; isFirstPayout: boolean }): string[] {
  const reasons: string[] = [];
  if (item.isFirstPayout) reasons.push('Lần rút đầu');
  if (item.amount >= MANUAL_REVIEW_AMOUNT) reasons.push('Từ 2 triệu');
  return reasons;
}

export function splitDateTime(value: string): { time: string; date: string } {
  const zone = { timeZone: 'Asia/Ho_Chi_Minh' } as const;
  const at = new Date(value);
  return {
    time: at.toLocaleTimeString('vi-VN', { ...zone, hour: '2-digit', minute: '2-digit' }),
    date: at.toLocaleDateString('vi-VN', {
      ...zone,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }),
  };
}

const phoneDigits = (text: string) => text.replace(/\D/g, '').replace(/^84/, '0');

/** Lọc tại chỗ vì hàng đợi ngắn. Khớp tên, chủ tài khoản, ngân hàng (không dấu) hoặc SĐT từ 3 chữ số. */
export function matchesBankSearch(
  account: {
    userName: string;
    accountHolderName: string;
    bankCode: string;
    userPhoneNumber: string;
  },
  query: string,
): boolean {
  const text = foldText(query.trim());
  if (!text) return true;
  const haystack = [
    account.userName,
    account.accountHolderName,
    account.bankCode,
    bankName(account.bankCode),
  ];
  if (haystack.some((value) => foldText(value).includes(text))) return true;
  const number = phoneDigits(query);
  return number.length >= 3 && phoneDigits(account.userPhoneNumber).includes(number);
}
