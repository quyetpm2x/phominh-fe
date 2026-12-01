// Ô trống, chữ hoặc số lẻ trả null để không gửi lên server: Number('') = 0 từng làm quỹ thưởng về 0.
// Không import gì để node --test nạp trực tiếp được.
const GROUPED = /^\d{1,3}([.,\s]\d{3})+$/;
const PLAIN = /^\d+$/;

export function parseConfigInteger(text: string): number | null {
  const value = text.trim();
  if (!PLAIN.test(value) && !GROUPED.test(value)) return null;
  const parsed = Number(value.replace(/[.,\s]/g, ''));
  return Number.isSafeInteger(parsed) ? parsed : null;
}

/** Định dạng ngay khi gõ, trả kèm vị trí con trỏ mới để gõ hoặc xoá giữa số không bị nhảy con trỏ. */
export function formatIntegerInput(raw: string, caret: number): { text: string; caret: number } {
  const digitsBefore = raw.slice(0, caret).replace(/\D/g, '').length;
  const all = raw.replace(/\D/g, '');
  const digits = all.replace(/^0+(?=\d)/, '');
  const dropped = all.length - digits.length;
  const text = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  let keep = Math.max(0, digitsBefore - dropped);
  let next = 0;
  while (keep > 0 && next < text.length) {
    if (/\d/.test(text[next] ?? '')) keep -= 1;
    next += 1;
  }
  return { text, caret: next };
}
