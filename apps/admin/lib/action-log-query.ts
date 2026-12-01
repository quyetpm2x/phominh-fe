// Bộ lọc nhật ký thao tác (A4) → query string gửi backend. Ngày là "YYYY-MM-DD" theo giờ Việt Nam, `to` tính trọn ngày
// (backend tự cộng). Không import runtime file lib khác để node --test nạp trực tiếp được.

export type DatePreset = 'today' | '7d' | '30d' | 'all' | 'custom';

export const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: 'all', label: 'Mọi lúc' },
  { value: 'today', label: 'Hôm nay' },
  { value: '7d', label: '7 ngày qua' },
  { value: '30d', label: '30 ngày qua' },
  { value: 'custom', label: 'Chọn khoảng ngày…' },
];

const DAY_MS = 86_400_000;
const VN_MS = 7 * 60 * 60 * 1000;

/** Ngày theo giờ VN, lùi `back` ngày, dạng YYYY-MM-DD. */
export function vnDay(now: Date, back = 0): string {
  return new Date(now.getTime() + VN_MS - back * DAY_MS).toISOString().slice(0, 10);
}

/** Mốc nhanh → khoảng ngày; "7 ngày" = hôm nay và 6 ngày trước. */
export function presetRange(preset: DatePreset, now: Date): { from: string; to: string } {
  const back = { today: 0, '7d': 6, '30d': 29 }[preset as 'today' | '7d' | '30d'];
  return back === undefined ? { from: '', to: '' } : { from: vnDay(now, back), to: vnDay(now) };
}

export interface ActionLogFilter {
  q: string;
  actions: string[];
  adminId: string;
  from: string;
  to: string;
}

/** Bỏ trường trống (trang 1 cũng bỏ); khoảng ngày bị nhập ngược (từ > đến) thì đổi chỗ thay vì trả về rỗng khó hiểu. */
export function actionLogQuery(filter: ActionLogFilter, page = 1): string {
  const [from, to] =
    filter.from && filter.to && filter.from > filter.to
      ? [filter.to, filter.from]
      : [filter.from, filter.to];
  const params = new URLSearchParams();
  const q = filter.q.trim();
  if (q) params.set('q', q);
  if (filter.actions.length) params.set('actions', filter.actions.join(','));
  if (filter.adminId) params.set('adminId', filter.adminId);
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  if (page > 1) params.set('page', String(page));
  const text = params.toString();
  return `/api/admin/action-logs${text ? `?${text}` : ''}`;
}
