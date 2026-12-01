// Bài khởi động loại khảo sát / sự kiện (E1): đổi dữ liệu form thành body gửi backend, kiểm tra trước các giới hạn hay sai (backend
// vẫn là chốt chặn thật). Không import runtime file lib khác để node --test nạp trực tiếp được.
import type { PostType } from './post-extras-format';

export interface SeedPollInput {
  options: string[];
  multiple: boolean;
  durationDays: 1 | 3 | 7;
}

export interface SeedEventInput {
  title: string;
  startsAt: string;
  endsAt?: string;
  placeText: string;
  capacity?: number;
}

export interface SeedExtrasForm {
  postType: PostType;
  /** Mỗi dòng 1 lựa chọn. */
  pollOptions: string;
  pollMultiple: boolean;
  pollDurationDays: string;
  eventTitle: string;
  /** Giá trị ô datetime-local ("2026-12-05T19:00"), hiểu là giờ Việt Nam. */
  eventStartsAt: string;
  eventEndsAt: string;
  eventPlace: string;
  eventCapacity: string;
}

export const EMPTY_SEED_EXTRAS: SeedExtrasForm = {
  postType: 'life',
  pollOptions: '',
  pollMultiple: false,
  pollDurationDays: '3',
  eventTitle: '',
  eventStartsAt: '',
  eventEndsAt: '',
  eventPlace: '',
  eventCapacity: '',
};

export type SeedExtras =
  | { postType: 'life' }
  | { postType: 'poll'; poll: SeedPollInput }
  | { postType: 'event'; event: SeedEventInput };

type Result<T> = { ok: true; value: T } | { ok: false; error: string };
const fail = (error: string): Result<never> => ({ ok: false, error });

/** "2026-12-05T19:00" (giờ Việt Nam, không phụ thuộc múi giờ máy admin) → ISO UTC; sai dạng thì null. */
export function vnLocalToIso(local: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const date = new Date(`${local}:00+07:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function buildPoll(form: SeedExtrasForm): Result<SeedPollInput> {
  const options = form.pollOptions
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (options.length < 2 || options.length > 6) return fail('Khảo sát cần từ 2 đến 6 lựa chọn.');
  if (options.some((option) => option.length > 60)) return fail('Mỗi lựa chọn tối đa 60 ký tự.');
  const unique = new Set(options.map((option) => option.toLocaleLowerCase('vi-VN')));
  if (unique.size !== options.length) return fail('Các lựa chọn không được trùng nhau.');
  const durationDays = Number(form.pollDurationDays);
  if (durationDays !== 1 && durationDays !== 3 && durationDays !== 7) {
    return fail('Thời hạn khảo sát là 1, 3 hoặc 7 ngày.');
  }
  return { ok: true, value: { options, multiple: form.pollMultiple, durationDays } };
}

function parseCapacity(text: string): Result<number | undefined> {
  const trimmed = text.trim();
  if (trimmed === '') return { ok: true, value: undefined };
  const capacity = Number(trimmed);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 10_000) {
    return fail('Giới hạn số người từ 1 đến 10.000, hoặc để trống.');
  }
  return { ok: true, value: capacity };
}

/** Giờ bắt đầu bắt buộc, giờ kết thúc tuỳ chọn (trống thì backend tự lấy bắt đầu + 2 giờ). */
function parseEventTimes(form: SeedExtrasForm): Result<{ startsAt: string; endsAt?: string }> {
  const startsAt = vnLocalToIso(form.eventStartsAt);
  if (!startsAt) return fail('Chọn giờ bắt đầu sự kiện.');
  if (!form.eventEndsAt) return { ok: true, value: { startsAt } };
  const endsAt = vnLocalToIso(form.eventEndsAt);
  if (!endsAt) return fail('Giờ kết thúc không hợp lệ.');
  if (endsAt <= startsAt) return fail('Giờ kết thúc phải sau giờ bắt đầu.');
  return { ok: true, value: { startsAt, endsAt } };
}

function buildEvent(form: SeedExtrasForm): Result<SeedEventInput> {
  const title = form.eventTitle.trim();
  const placeText = form.eventPlace.trim();
  if (title.length < 1 || title.length > 80) return fail('Tên sự kiện từ 1 đến 80 ký tự.');
  if (placeText.length < 1 || placeText.length > 120) return fail('Địa điểm từ 1 đến 120 ký tự.');
  const times = parseEventTimes(form);
  if (!times.ok) return times;
  const capacity = parseCapacity(form.eventCapacity);
  if (!capacity.ok) return capacity;
  return {
    ok: true,
    value: {
      title,
      placeText,
      ...times.value,
      ...(capacity.value === undefined ? {} : { capacity: capacity.value }),
    },
  };
}

/** Phần body riêng của loại bài; sai giới hạn thì trả câu báo lỗi để hiện ngay dưới form. */
export function buildSeedExtras(form: SeedExtrasForm): Result<SeedExtras> {
  if (form.postType === 'poll') {
    const poll = buildPoll(form);
    return poll.ok ? { ok: true, value: { postType: 'poll', poll: poll.value } } : poll;
  }
  if (form.postType === 'event') {
    const event = buildEvent(form);
    return event.ok ? { ok: true, value: { postType: 'event', event: event.value } } : event;
  }
  return { ok: true, value: { postType: 'life' } };
}
