import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  eventAttendanceText,
  eventIsOver,
  eventMoment,
  eventStatusLabel,
  eventWhen,
  pollNewAccountWarning,
  pollOptionPercent,
  pollStatusText,
  postTypeLabel,
} from './post-extras-format.ts';

// 19:00–21:00 Thứ Bảy 5/12/2026 giờ Việt Nam.
const EVENT = {
  startsAt: '2026-12-05T12:00:00.000Z',
  endsAt: '2026-12-05T14:00:00.000Z',
  capacity: null,
  attendeeCount: 0,
  canceled: false,
};

test('postTypeLabel: bài thường / loại lạ không có nhãn', () => {
  assert.equal(postTypeLabel('poll'), 'Khảo sát');
  assert.equal(postTypeLabel('event'), 'Sự kiện');
  assert.equal(postTypeLabel('life'), null);
  assert.equal(postTypeLabel(undefined), null);
  assert.equal(postTypeLabel('toString'), null);
});

test('pollOptionPercent: làm tròn, không chia cho 0', () => {
  assert.equal(pollOptionPercent(0, 0), 0);
  assert.equal(pollOptionPercent(3, 0), 0);
  assert.equal(pollOptionPercent(1, 3), 33);
  assert.equal(pollOptionPercent(2, 3), 67);
  assert.equal(pollOptionPercent(5, 5), 100);
  assert.equal(pollOptionPercent(7, 5), 100);
});

test('eventMoment / eventWhen: luôn theo giờ Việt Nam', () => {
  assert.equal(eventMoment(EVENT.startsAt), '19:00 Thứ Bảy, 5/12/2026');
  assert.equal(eventWhen(EVENT.startsAt, EVENT.endsAt), '19:00 – 21:00 Thứ Bảy, 5/12/2026');
  // 23:00 Thứ Bảy tới 01:00 Chủ Nhật giờ Việt Nam (cùng ngày nếu tính theo UTC).
  assert.equal(
    eventWhen('2026-12-05T16:00:00.000Z', '2026-12-05T18:00:00.000Z'),
    '23:00 Thứ Bảy, 5/12/2026 – 01:00 Chủ Nhật, 6/12/2026',
  );
});

test('pollStatusText', () => {
  assert.equal(pollStatusText({ closed: true, closesAt: EVENT.startsAt }), 'Đã kết thúc');
  assert.equal(
    pollStatusText({ closed: false, closesAt: EVENT.startsAt }),
    'Đang mở tới 19:00 Thứ Bảy, 5/12/2026',
  );
});

test('pollNewAccountWarning: cần ≥ 4 người bầu và ≥ 50% tài khoản mới', () => {
  assert.equal(pollNewAccountWarning({ newAccountVoters: 0, totalVoters: 0 }), null);
  assert.equal(pollNewAccountWarning({ newAccountVoters: 3, totalVoters: 3 }), null);
  assert.equal(pollNewAccountWarning({ newAccountVoters: 1, totalVoters: 4 }), null);
  assert.equal(
    pollNewAccountWarning({ newAccountVoters: 2, totalVoters: 4 }),
    '2/4 người bầu là tài khoản mới (< 7 ngày)',
  );
  assert.equal(
    pollNewAccountWarning({ newAccountVoters: 9, totalVoters: 10 }),
    '9/10 người bầu là tài khoản mới (< 7 ngày)',
  );
});

test('eventStatusLabel: huỷ > kết thúc > đang diễn ra > đủ chỗ > sắp diễn ra', () => {
  const before = new Date('2026-12-05T11:00:00.000Z');
  const during = new Date('2026-12-05T12:00:00.000Z');
  const after = new Date('2026-12-05T14:00:00.000Z');
  assert.deepEqual(eventStatusLabel(EVENT, before), { label: 'Sắp diễn ra', tone: 'ok' });
  assert.deepEqual(eventStatusLabel(EVENT, during), { label: 'Đang diễn ra', tone: 'ok' });
  assert.deepEqual(eventStatusLabel(EVENT, after), { label: 'Đã kết thúc', tone: 'neutral' });
  const full = { ...EVENT, capacity: 5, attendeeCount: 5 };
  assert.deepEqual(eventStatusLabel(full, before), { label: 'Đã đủ chỗ', tone: 'warn' });
  assert.deepEqual(eventStatusLabel(full, during), { label: 'Đang diễn ra', tone: 'ok' });
  assert.deepEqual(eventStatusLabel({ ...full, attendeeCount: 4 }, before).label, 'Sắp diễn ra');
  assert.deepEqual(eventStatusLabel({ ...EVENT, canceled: true }, before), {
    label: 'Đã huỷ',
    tone: 'bad',
  });
});

test('eventIsOver: đã huỷ hoặc qua giờ kết thúc', () => {
  assert.equal(eventIsOver(EVENT, new Date('2026-12-05T13:59:59.000Z')), false);
  assert.equal(eventIsOver(EVENT, new Date('2026-12-05T14:00:00.000Z')), true);
  assert.equal(
    eventIsOver({ ...EVENT, canceled: true }, new Date('2026-12-01T00:00:00.000Z')),
    true,
  );
});

test('eventAttendanceText', () => {
  assert.equal(eventAttendanceText({ attendeeCount: 12, capacity: null }), '12 người tham gia');
  assert.equal(eventAttendanceText({ attendeeCount: 12, capacity: 30 }), '12 / 30 người tham gia');
  assert.equal(
    eventAttendanceText({ attendeeCount: 1200, capacity: 10000 }),
    '1.200 / 10.000 người tham gia',
  );
});
