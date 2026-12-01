// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  barLayout,
  formatPercent,
  freshFeedStatus,
  longDay,
  percentDelta,
  shortDay,
  tickIndexes,
} from './fresh-feed.ts';

test('freshFeedStatus: mốc 40%', () => {
  assert.equal(freshFeedStatus(null), 'none');
  assert.equal(freshFeedStatus(39.9), 'below');
  assert.equal(freshFeedStatus(40), 'met');
});

test('formatPercent: dấu phẩy kiểu Việt', () => {
  assert.equal(formatPercent(14.1), '14,1%');
  assert.equal(formatPercent(50), '50%');
  assert.equal(formatPercent(null), '—');
});

test('percentDelta: điểm phần trăm so với kỳ trước', () => {
  assert.deepEqual(percentDelta(14.1, 10.9), { text: '+3,2 điểm', direction: 'up' });
  assert.deepEqual(percentDelta(10, 12.5), { text: '−2,5 điểm', direction: 'down' });
  assert.deepEqual(percentDelta(10, 10), { text: 'Không đổi', direction: 'flat' });
  assert.equal(percentDelta(10, null), null);
});

test('shortDay / longDay', () => {
  assert.equal(shortDay('2026-11-07'), '7/11');
  assert.equal(longDay('2026-11-27'), 'Thứ Sáu, 27/11/2026');
  assert.equal(longDay('2026-11-29'), 'Chủ nhật, 29/11/2026');
});

test('tickIndexes: ít ngày ghi hết; nhiều ngày tối đa 8 nhãn, có đầu và cuối', () => {
  assert.deepEqual(tickIndexes(7), [0, 1, 2, 3, 4, 5, 6]);
  const ticks = tickIndexes(30);
  assert.ok(ticks.length <= 8);
  assert.equal(ticks[0], 0);
  assert.equal(ticks[ticks.length - 1], 29);
  assert.deepEqual(tickIndexes(0), []);
});

test('barLayout: cột tối đa 24px, chừa khoảng trống, tối thiểu 2px', () => {
  assert.deepEqual(barLayout(7, 700), { band: 100, bar: 24 });
  assert.equal(barLayout(90, 450).bar, 3);
  assert.equal(barLayout(90, 180).bar, 2);
  assert.deepEqual(barLayout(0, 100), { band: 0, bar: 0 });
});
