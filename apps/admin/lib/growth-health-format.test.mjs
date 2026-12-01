// Chạy: pnpm test (node --test).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  durationText,
  heatLevel,
  percent,
  periodTick,
  periodTitle,
  pooledRate,
  pooledShare,
  shareAtLeast,
} from './growth-health-format.ts';

test('nhãn kỳ tuần / tháng', () => {
  assert.equal(periodTick('2026-11-23', 'week'), '23/11');
  assert.equal(periodTick('2026-05', 'month'), 'T5');
  assert.equal(periodTick('2026-01', 'month'), 'T1/26');
  assert.equal(periodTick('2025-12', 'month', true), 'T12/25');
  assert.equal(periodTitle('2026-12-28', 'week'), 'Tuần 28/12 – 3/1/2027');
  assert.equal(periodTitle('2026-11', 'month'), 'Tháng 11/2026');
});

test('percent', () => {
  assert.equal(percent(0.4167), '42%');
  assert.equal(percent(null), '—');
});

test('pooledRate: gộp các đợt đã đi hết kỳ k, bỏ ô rơi vào kỳ đang chạy', () => {
  const cohorts = [
    { size: 10, users: [10, 4, 2] },
    { size: 10, users: [9, 6, null] },
    { size: 5, users: [5, null, null] },
  ];
  // k=1: chỉ đợt 0 (đợt 1 ở kỳ 1 là kỳ đang chạy).
  assert.equal(pooledRate(cohorts, 1), 0.4);
  // k=0: đợt 0 và 1.
  assert.equal(pooledRate(cohorts, 0), 19 / 20);
  assert.equal(pooledRate(cohorts, 2), null);
});

test('heatLevel', () => {
  assert.equal(heatLevel(null), 0);
  assert.equal(heatLevel(0), 0);
  assert.equal(heatLevel(0.05), 1);
  assert.equal(heatLevel(0.3), 3);
  assert.equal(heatLevel(0.75), 5);
});

test('shareAtLeast: % người từ N ngày trở lên', () => {
  assert.equal(shareAtLeast([5, 3, 1, 1], 3), 0.2);
  assert.equal(shareAtLeast([0, 0], 1), null);
});

test('pooledShare: gộp theo số người, bỏ đợt chưa đủ', () => {
  assert.equal(pooledShare([{ eligible: 10, rate: 0.5 }, { eligible: 30, rate: 0.1 }, { eligible: 0, rate: null }]), 0.2);
  assert.equal(pooledShare([{ eligible: 0, rate: null }]), null);
});

test('durationText', () => {
  assert.equal(durationText(45), '45 phút');
  assert.equal(durationText(150), '2,5 giờ');
  assert.equal(durationText(60 * 72), '3 ngày');
  assert.equal(durationText(null), '—');
});
