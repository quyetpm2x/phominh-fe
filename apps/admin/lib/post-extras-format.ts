// Không import runtime file lib khác để node --test nạp trực tiếp được.
import type { Tone } from './types';

export type PostType = 'life' | 'poll' | 'event';

/** Bình chọn ẩn danh: chỉ có số đếm, không biết ai bầu gì. */
export interface AdminPostPoll {
  multiple: boolean;
  closesAt: string;
  closed: boolean;
  totalVoters: number;
  /** Số người bầu có tài khoản tạo chưa đủ 7 ngày tính tới lúc bầu. */
  newAccountVoters: number;
  options: { id: string; text: string; votes: number }[];
}

export interface AdminPostEvent {
  title: string;
  startsAt: string;
  endsAt: string;
  placeText: string;
  capacity: number | null;
  attendeeCount: number;
  canceled: boolean;
  timeEditCount: number;
  /** Tối đa 100 người tham gia sớm nhất; tổng thật ở attendeeTotal. */
  attendees: { id: string; name: string; phoneNumber: string; joinedAt: string }[];
  attendeeTotal: number;
}

const TYPE_LABEL: Record<Exclude<PostType, 'life'>, string> = {
  poll: 'Khảo sát',
  event: 'Sự kiện',
};

/** Bài thường và loại lạ không gắn nhãn. */
export function postTypeLabel(type: string | null | undefined): string | null {
  return type === 'poll' || type === 'event' ? TYPE_LABEL[type] : null;
}

const VN = 'Asia/Ho_Chi_Minh';
const TIME = new Intl.DateTimeFormat('vi-VN', { timeZone: VN, hour: '2-digit', minute: '2-digit' });
const DAY = new Intl.DateTimeFormat('vi-VN', {
  timeZone: VN,
  weekday: 'long',
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
});

export function eventMoment(iso: string): string {
  const date = new Date(iso);
  return `${TIME.format(date)} ${DAY.format(date)}`;
}

export function eventWhen(startsAt: string, endsAt: string): string {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  if (DAY.format(start) === DAY.format(end)) {
    return `${TIME.format(start)} – ${TIME.format(end)} ${DAY.format(start)}`;
  }
  return `${eventMoment(startsAt)} – ${eventMoment(endsAt)}`;
}

export function pollOptionPercent(votes: number, total: number): number {
  if (total <= 0 || votes <= 0) return 0;
  return Math.min(100, Math.round((votes / total) * 100));
}

export function pollStatusText(poll: Pick<AdminPostPoll, 'closed' | 'closesAt'>): string {
  return poll.closed ? 'Đã kết thúc' : `Đang mở tới ${eventMoment(poll.closesAt)}`;
}

const NEW_VOTER_MIN_TOTAL = 4;
const NEW_VOTER_RATIO = 0.5;

/** Nghi phiếu ảo khi có từ 4 người bầu và ít nhất 50% là tài khoản mới. */
export function pollNewAccountWarning(
  poll: Pick<AdminPostPoll, 'newAccountVoters' | 'totalVoters'>,
): string | null {
  const { newAccountVoters, totalVoters } = poll;
  if (totalVoters < NEW_VOTER_MIN_TOTAL || newAccountVoters / totalVoters < NEW_VOTER_RATIO) {
    return null;
  }
  return `${newAccountVoters}/${totalVoters} người bầu là tài khoản mới (< 7 ngày)`;
}

type EventState = Pick<
  AdminPostEvent,
  'startsAt' | 'endsAt' | 'capacity' | 'attendeeCount' | 'canceled'
>;

export function eventIsOver(event: Pick<EventState, 'endsAt' | 'canceled'>, now: Date): boolean {
  return event.canceled || now.getTime() >= new Date(event.endsAt).getTime();
}

export function eventStatusLabel(event: EventState, now: Date): { label: string; tone: Tone } {
  const time = now.getTime();
  if (event.canceled) return { label: 'Đã huỷ', tone: 'bad' };
  if (time >= new Date(event.endsAt).getTime()) return { label: 'Đã kết thúc', tone: 'neutral' };
  if (time >= new Date(event.startsAt).getTime()) return { label: 'Đang diễn ra', tone: 'ok' };
  if (event.capacity !== null && event.attendeeCount >= event.capacity) {
    return { label: 'Đã đủ chỗ', tone: 'warn' };
  }
  return { label: 'Sắp diễn ra', tone: 'ok' };
}

export function eventAttendanceText(
  event: Pick<AdminPostEvent, 'attendeeCount' | 'capacity'>,
): string {
  const count = event.attendeeCount.toLocaleString('vi-VN');
  return event.capacity === null
    ? `${count} người tham gia`
    : `${count} / ${event.capacity.toLocaleString('vi-VN')} người tham gia`;
}
