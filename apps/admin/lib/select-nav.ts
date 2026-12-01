// Mẫu "select-only combobox" của WAI-ARIA: phím điều hướng bỏ qua lựa chọn bị khoá, gõ chữ để nhảy tới
// lựa chọn bắt đầu bằng chữ đó (không phân biệt hoa thường và dấu).

export interface SelectNavOption {
  label: string;
  disabled?: boolean;
}

/** Dừng ở đầu/cuối như select gốc; không có thì giữ `from`. */
export function stepIndex(options: readonly SelectNavOption[], from: number, step: 1 | -1): number {
  for (let i = from + step; i >= 0 && i < options.length; i += step) {
    if (!options[i]?.disabled) return i;
  }
  return from;
}

export function edgeIndex(options: readonly SelectNavOption[], edge: 'first' | 'last'): number {
  const start = edge === 'first' ? -1 : options.length;
  const found = stepIndex(options, start, edge === 'first' ? 1 : -1);
  return found === start ? -1 : found;
}

export function foldText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function typeaheadIndex(
  options: readonly SelectNavOption[],
  query: string,
  from: number,
): number {
  const needle = foldText(query);
  if (!needle) return -1;
  for (let offset = 1; offset <= options.length; offset++) {
    const i = (from + offset + options.length) % options.length;
    const option = options[i];
    if (option && !option.disabled && foldText(option.label).startsWith(needle)) return i;
  }
  return -1;
}

export function navigateKey(
  options: readonly SelectNavOption[],
  active: number,
  key: string,
): number | null {
  if (key === 'ArrowDown') return stepIndex(options, active, 1);
  if (key === 'ArrowUp') return stepIndex(options, active, -1);
  if (key === 'Home') return edgeIndex(options, 'first');
  if (key === 'End') return edgeIndex(options, 'last');
  return null;
}

/** Bỏ dấu cách (dùng để chọn) và tổ hợp phím tắt. */
export function isTypeaheadKey(event: {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
}): boolean {
  return (
    event.key.length === 1 && event.key !== ' ' && !event.metaKey && !event.ctrlKey && !event.altKey
  );
}
