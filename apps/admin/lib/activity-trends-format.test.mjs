// Chạy: pnpm test (node --test).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  averageOf,
  monthTick,
  monthTitle,
  niceMax,
  peakOf,
  recentMonths,
  recentYears,
} from './activity-trends-format.ts';

test('tháng gần nhất theo giờ VN, qua ranh năm', () => {
  const now = new Date('2026-12-31T17:30:00Z'); // 00:30 VN 1/1/2027
  assert.deepEqual(
    recentMonths(3, now).map((m) => m.value),
    ['2027-01', '2026-12', '2026-11'],
  );
  assert.equal(recentMonths(1, new Date('2026-11-29T09:00:00Z'))[0].label, 'Tháng 11/2026');
});

test('năm gần nhất', () => {
  assert.deepEqual(recentYears(3, new Date('2026-11-29T09:00:00Z')), [2026, 2025, 2024]);
});

test('mốc trục tròn đẹp', () => {
  assert.equal(niceMax(0), 1);
  assert.equal(niceMax(7), 10);
  assert.equal(niceMax(19), 20);
  assert.equal(niceMax(23), 25);
  assert.equal(niceMax(8_882), 10_000);
  assert.equal(niceMax(5), 5);
});

test('đỉnh và trung bình', () => {
  const items = [{ v: 2 }, { v: 5 }, { v: 5 }, { v: 0 }];
  assert.equal(peakOf(items, (i) => i.v), items[1]);
  assert.equal(peakOf([{ v: 0 }], (i) => i.v), undefined);
  assert.equal(averageOf(items, (i) => i.v), 3);
  assert.equal(averageOf([], (i) => i.v), 0);
});

test('monthTick: kèm năm ở mốc đầu / tháng 1', () => {
  assert.equal(monthTick('2025-12', true), 'T12/25');
  assert.equal(monthTick('2026-01'), 'T1/26');
  assert.equal(monthTick('2026-05'), 'T5');
});

test('monthTitle', () => {
  assert.equal(monthTitle('2026-11'), 'Tháng 11/2026');
});
