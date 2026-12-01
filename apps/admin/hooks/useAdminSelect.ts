import * as React from 'react';

import { useSelectKeys } from './useSelectKeys';

import { edgeIndex, type SelectNavOption } from '@/lib/select-nav';

/** Chỗ trống dưới nút mà ít hơn ngần này (px) và phía trên rộng hơn thì mở danh sách lên trên. */
const MIN_SPACE_BELOW = 280;

export type SelectOptionLike = SelectNavOption & { value: string };

// State của AdminSelect: mở/đóng, lựa chọn đang trỏ, hướng mở. Focus luôn ở nút; bàn phím ở useSelectKeys.
export function useAdminSelect(
  options: readonly SelectOptionLike[],
  value: string,
  onChange: (value: string) => void,
) {
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const [above, setAbove] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const selected = options.findIndex((option) => option.value === value);

  const openList = (index = selected >= 0 ? selected : edgeIndex(options, 'first')) => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const below = window.innerHeight - rect.bottom;
      setAbove(below < MIN_SPACE_BELOW && rect.top > below);
    }
    setActive(index);
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };
  const choose = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    if (option.value !== value) onChange(option.value);
    close();
  };

  // Bấm ra ngoài thì đóng (không kéo focus về nút — người dùng đang bấm chỗ khác).
  usePointerOutside(rootRef, open, () => setOpen(false));

  const onKeyDown = useSelectKeys({
    options,
    open,
    active,
    selected,
    setActive,
    openList,
    close,
    choose,
  });
  return {
    open,
    active,
    setActive,
    above,
    rootRef,
    triggerRef,
    selected,
    openList,
    close,
    choose,
    onKeyDown,
  };
}

/** Gọi `onOutside` khi bấm/chạm ra ngoài `ref` trong lúc `active`. */
function usePointerOutside(
  ref: React.RefObject<HTMLElement | null>,
  active: boolean,
  onOutside: () => void,
) {
  const latest = React.useRef(onOutside);
  React.useEffect(() => {
    latest.current = onOutside;
  });
  React.useEffect(() => {
    if (!active) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) latest.current();
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [ref, active]);
}
