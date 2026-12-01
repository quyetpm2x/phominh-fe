import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildSeedExtras, EMPTY_SEED_EXTRAS, vnLocalToIso } from './seed-post-input.ts';

const poll = (over) => buildSeedExtras({ ...EMPTY_SEED_EXTRAS, postType: 'poll', ...over });
const event = (over) =>
  buildSeedExtras({
    ...EMPTY_SEED_EXTRAS,
    postType: 'event',
    eventTitle: ' Họp tổ dân phố ',
    eventStartsAt: '2026-12-05T19:00',
    eventPlace: ' Nhà văn hoá tổ 5 ',
    ...over,
  });

test('vnLocalToIso: hiểu là giờ Việt Nam dù máy đặt múi giờ nào', () => {
  assert.equal(vnLocalToIso('2026-12-05T19:00'), '2026-12-05T12:00:00.000Z');
  assert.equal(vnLocalToIso('2026-12-05T03:30'), '2026-12-04T20:30:00.000Z');
  assert.equal(vnLocalToIso(''), null);
  assert.equal(vnLocalToIso('2026-13-45T99:00'), null);
});

test('bài thường: không kèm khối nào', () => {
  assert.deepEqual(buildSeedExtras(EMPTY_SEED_EXTRAS), { ok: true, value: { postType: 'life' } });
});

test('khảo sát: cắt khoảng trắng, bỏ dòng trống', () => {
  assert.deepEqual(poll({ pollOptions: ' Có \n\n Không\n', pollMultiple: true }), {
    ok: true,
    value: {
      postType: 'poll',
      poll: { options: ['Có', 'Không'], multiple: true, durationDays: 3 },
    },
  });
});

test('khảo sát: 2–6 lựa chọn, ≤ 60 ký tự, không trùng (không phân biệt hoa thường)', () => {
  assert.equal(poll({ pollOptions: 'Có' }).ok, false);
  assert.equal(poll({ pollOptions: 'a\nb\nc\nd\ne\nf\ng' }).ok, false);
  assert.equal(poll({ pollOptions: 'a\nb\nc\nd\ne\nf' }).ok, true);
  assert.equal(poll({ pollOptions: `Có\n${'x'.repeat(61)}` }).ok, false);
  assert.equal(poll({ pollOptions: `Có\n${'x'.repeat(60)}` }).ok, true);
  assert.deepEqual(poll({ pollOptions: 'Đồng ý\nđồng ý' }), {
    ok: false,
    error: 'Các lựa chọn không được trùng nhau.',
  });
  assert.equal(poll({ pollOptions: 'Có\nKhông', pollDurationDays: '2' }).ok, false);
});

test('sự kiện: trống giờ kết thúc / giới hạn thì không gửi 2 trường đó', () => {
  assert.deepEqual(event({}), {
    ok: true,
    value: {
      postType: 'event',
      event: {
        title: 'Họp tổ dân phố',
        startsAt: '2026-12-05T12:00:00.000Z',
        placeText: 'Nhà văn hoá tổ 5',
      },
    },
  });
  const full = event({ eventEndsAt: '2026-12-05T21:00', eventCapacity: ' 30 ' });
  assert.equal(full.ok, true);
  assert.equal(full.value.event.endsAt, '2026-12-05T14:00:00.000Z');
  assert.equal(full.value.event.capacity, 30);
});

test('sự kiện: báo lỗi các giới hạn', () => {
  assert.equal(event({ eventTitle: '  ' }).ok, false);
  assert.equal(event({ eventTitle: 'x'.repeat(81) }).ok, false);
  assert.equal(event({ eventPlace: '' }).ok, false);
  assert.equal(event({ eventPlace: 'x'.repeat(121) }).ok, false);
  assert.equal(event({ eventStartsAt: '' }).ok, false);
  assert.deepEqual(event({ eventEndsAt: '2026-12-05T19:00' }), {
    ok: false,
    error: 'Giờ kết thúc phải sau giờ bắt đầu.',
  });
  for (const eventCapacity of ['0', '10001', '1.5', 'abc']) {
    assert.equal(event({ eventCapacity }).ok, false, eventCapacity);
  }
  assert.equal(event({ eventCapacity: '10000' }).ok, true);
});
