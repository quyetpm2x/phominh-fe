import { cn } from '@pho-minh/ui';

import { PanelIcon } from './panel-icon';

const FOOTER_BUTTON =
  'flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-white/75 hover:bg-white/10 hover:text-white';

/** Chân sidebar (luôn ở đáy, không cuộn theo menu): mở / thu gọn mọi mục — trái; ẩn cả thanh — phải (chỉ màn rộng). */
export function SidebarFooter(props: {
  expand: boolean;
  onToggleAll: () => void;
  onHide: () => void;
}) {
  return (
    <div className="flex flex-none items-center justify-between gap-2 border-t border-white/10 px-2.5 py-2">
      <button type="button" onClick={props.onToggleAll} className={FOOTER_BUTTON}>
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
          <path
            d={props.expand ? 'M4 6l4 4 4-4M4 2l4 4 4-4' : 'M4 10l4-4 4 4M4 14l4-4 4 4'}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {props.expand ? 'Mở tất cả mục' : 'Thu gọn mục'}
      </button>
      <button
        type="button"
        onClick={props.onHide}
        aria-controls="admin-sidebar"
        title="Ẩn thanh menu"
        className={cn(FOOTER_BUTTON, 'hidden md:flex')}
      >
        <PanelIcon direction="close" />
        Ẩn menu
      </button>
    </div>
  );
}
