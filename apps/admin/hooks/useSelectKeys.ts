import * as React from 'react';

import {
  isTypeaheadKey,
  navigateKey,
  typeaheadIndex,
  type SelectNavOption,
} from '@/lib/select-nav';

const TYPEAHEAD_RESET_MS = 600;

// Bàn phím của AdminSelect, như select gốc: đóng → ↑ ↓ Enter Space mở; mở → ↑ ↓ Home End di chuyển, Enter/Space chọn,
// Esc đóng, Tab đóng và đi tiếp. Gõ chữ: đang mở thì trỏ tới lựa chọn khớp, đang đóng thì chọn luôn (như select gốc).
export function useSelectKeys(ctx: {
  options: readonly SelectNavOption[];
  open: boolean;
  active: number;
  selected: number;
  setActive: (index: number) => void;
  openList: () => void;
  close: (refocus?: boolean) => void;
  choose: (index: number) => void;
}) {
  const typed = React.useRef({ text: '', at: 0 });

  const typeahead = (key: string) => {
    const now = Date.now();
    const text = now - typed.current.at > TYPEAHEAD_RESET_MS ? key : typed.current.text + key;
    typed.current = { text, at: now };
    const from = ctx.open ? ctx.active : ctx.selected;
    // Gõ tiếp chữ thứ 2+ thì tìm từ chính vị trí đang đứng (nó vẫn có thể khớp chuỗi dài hơn).
    const found = typeaheadIndex(ctx.options, text, text.length > 1 ? from - 1 : from);
    if (found < 0) return;
    if (ctx.open) ctx.setActive(found);
    else ctx.choose(found);
  };

  const onOpenKey = (event: React.KeyboardEvent) => {
    const next = navigateKey(ctx.options, ctx.active, event.key);
    if (next !== null) {
      event.preventDefault();
      ctx.setActive(next);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      ctx.choose(ctx.active);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      ctx.close();
    } else if (event.key === 'Tab') ctx.close(false);
  };

  return (event: React.KeyboardEvent) => {
    if (isTypeaheadKey(event)) typeahead(event.key);
    else if (ctx.open) onOpenKey(event);
    else if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      ctx.openList();
    }
  };
}
