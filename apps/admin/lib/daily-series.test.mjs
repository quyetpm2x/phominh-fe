// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fillDailySeries, lastVnDays, latestValue } from './daily-series.ts';

const NOW = new Date('2026-11-28T18:00:00Z'); // 1h sáng 29/11 giờ VN

test('lastVnDays: tính cả hôm nay theo giờ VN', () => {
  assert.deepEqual(lastVnDays(3, NOW), ['2026-11-27', '2026-11-28', '2026-11-29']);
});

test('fillDailySeries: đủ ngày, ngày thiếu là null, nhận cả chuỗi ISO đầy đủ', () => {
  assert.deepEqual(
    fillDailySeries([{ day: '2026-11-28T00:00:00.000Z', percent: 12.5 }], 3, NOW),
    [
      { day: '2026-11-27', percent: null },
      { day: '2026-11-28', percent: 12.5 },
      { day: '2026-11-29', percent: null },
    ],
  );
});

test('latestValue: ngày gần nhất có dữ liệu', () => {
  assert.equal(latestValue([{ percent: 10 }, { percent: 20 }, { percent: null }]), 20);
  assert.equal(latestValue([{ percent: null }]), null);
});
