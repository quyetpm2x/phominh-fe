// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { compactNumber, fillDailyCounts, niceTicks, sumCounts } from './count-chart.ts';

test('fillDailyCounts: đủ ngày theo giờ VN, ngày trống = 0', () => {
  const now = new Date('2026-11-28T18:00:00Z'); // 01:00 ngày 29/11 giờ VN
  assert.deepEqual(fillDailyCounts([{ day: '2026-11-28', value: 5 }], 3, now), [
    { day: '2026-11-27', value: 0 },
    { day: '2026-11-28', value: 5 },
    { day: '2026-11-29', value: 0 },
  ]);
});

test('niceTicks: bước tròn, phủ được max', () => {
  assert.deepEqual(niceTicks(0), [0, 1]);
  assert.deepEqual(niceTicks(3), [0, 1, 2, 3]);
  assert.deepEqual(niceTicks(97), [0, 25, 50, 75, 100]);
  assert.deepEqual(niceTicks(3_000_000), [0, 1_000_000, 2_000_000, 3_000_000]);
  const ticks = niceTicks(1234);
  assert.ok(ticks[ticks.length - 1] >= 1234 && ticks.length <= 6);
});

test('compactNumber + sumCounts', () => {
  assert.equal(compactNumber(950), '950');
  assert.equal(compactNumber(1_250), '1,3 N');
  assert.equal(compactNumber(3_000_000), '3 Tr');
  assert.equal(compactNumber(2_400_000_000), '2,4 Tỷ');
  assert.equal(
    sumCounts([
      { day: 'a', value: 2 },
      { day: 'b', value: 3 },
    ]),
    5,
  );
});
