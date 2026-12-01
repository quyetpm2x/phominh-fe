// Hàm thuần hiển thị tài khoản nhận tiền ở trang I1 và tab "Rút tiền" trong hồ sơ user.

import { foldText } from './select-nav.ts';

// Backend chỉ lưu mã ngân hàng (viết tắt theo Napas) — cùng danh mục với app mobile (features/wallet/bank/banks.ts).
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

/** Tên ngân hàng dễ đọc; mã lạ thì hiện chính mã đó. */
export const bankName = (code: string) => BANK_NAMES[code.toUpperCase()] ?? code;

/** "0123456789" → "0123 4567 89" — nhóm 4 số để đối chiếu từng cụm với ngân hàng. */
export const groupAccountNumber = (value: string) =>
  value.replace(/\s+/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');

/** Ngưỡng bắt buộc soát kỹ — khớp ADMIN_REVIEW_THRESHOLD ở backend (reward-payout.util.ts). */
export const MANUAL_REVIEW_AMOUNT = 2_000_000;

/** Lý do yêu cầu này bắt buộc soát kỹ (rỗng = không bắt buộc). */
export function manualReviewReasons(item: { amount: number; isFirstPayout: boolean }): string[] {
  const reasons: string[] = [];
  if (item.isFirstPayout) reasons.push('Lần rút đầu');
  if (item.amount >= MANUAL_REVIEW_AMOUNT) reasons.push('Từ 2 triệu');
  return reasons;
}

export const formatVnd = (value: number) => `${value.toLocaleString('vi-VN')}₫`;

/** Giờ Việt Nam, tách 2 dòng cho bảng: "08:13" và "29/11/2026". */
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

/**
 * Ô tìm ở bảng tài khoản ngân hàng chờ duyệt (lọc tại chỗ — hàng đợi ngắn): khớp tên người dùng / tên chủ tài khoản /
 * tên hoặc mã ngân hàng không dấu, hoặc SĐT (gõ 09…, +849…, ≥3 chữ số).
 */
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
