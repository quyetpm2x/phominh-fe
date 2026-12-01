// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { computeRange, todayValue } from './vn-date-range.ts';

test('ngày theo giờ VN: 00:00 VN = 17:00 UTC hôm trước', () => {
  assert.deepEqual(computeRange('day', '2026-11-27'), {
    dateFrom: '2026-11-26T17:00:00.000Z',
    dateTo: '2026-11-27T17:00:00.000Z',
  });
});

test('tháng theo giờ VN, tháng 12 sang năm mới', () => {
  assert.deepEqual(computeRange('month', '2026-12'), {
    dateFrom: '2026-11-30T17:00:00.000Z',
    dateTo: '2026-12-31T17:00:00.000Z',
  });
  assert.equal(computeRange('month', '2026-02').dateTo, '2026-02-28T17:00:00.000Z');
});

test('hôm nay theo giờ VN dù đồng hồ UTC vẫn còn ngày hôm trước', () => {
  const lateUtc = new Date('2026-11-30T18:30:00Z'); // 01:30 ngày 01/12 giờ VN
  assert.equal(todayValue('day', lateUtc), '2026-12-01');
  assert.equal(todayValue('month', lateUtc), '2026-12');
});

test('ô ngày bị xoá trắng không làm vỡ trang, lấy mốc hiện tại', () => {
  assert.deepEqual(computeRange('day', ''), computeRange('day', todayValue('day')));
  assert.deepEqual(computeRange('month', ''), computeRange('month', todayValue('month')));
});
