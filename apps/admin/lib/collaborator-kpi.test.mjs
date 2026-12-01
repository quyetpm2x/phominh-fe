// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  isCurrentPeriod,
  kpiProgress,
  periodLabel,
  shiftPeriod,
  teamTotals,
} from './collaborator-kpi.ts';

test('kpiProgress: chưa đặt mục tiêu chỉ hiện số; có mục tiêu thì tỉ lệ, vượt vẫn là 1', () => {
  assert.deepEqual(kpiProgress(12, 0), { text: '12', ratio: null, met: false });
  assert.deepEqual(kpiProgress(6, 24), { text: '6 / 24', ratio: 0.25, met: false });
  assert.deepEqual(kpiProgress(30, 24), { text: '30 / 24', ratio: 1, met: true });
  assert.equal(kpiProgress(1200, 2000).text, '1.200 / 2.000');
});

test('periodLabel: tiếng Việt, không số 0 ở đầu', () => {
  assert.equal(periodLabel('month', '2026-11'), 'Tháng 11/2026');
  assert.equal(periodLabel('day', '2026-11-09'), 'Ngày 9/11/2026');
});

test('shiftPeriod: qua năm, qua tháng, qua ngày cuối tháng', () => {
  assert.equal(shiftPeriod('month', '2026-01', -1), '2025-12');
  assert.equal(shiftPeriod('month', '2026-12', 1), '2027-01');
  assert.equal(shiftPeriod('day', '2026-11-30', 1), '2026-12-01');
  assert.equal(shiftPeriod('day', '2026-03-01', -1), '2026-02-28');
});

test('isCurrentPeriod: theo giờ VN (23h UTC đã là hôm sau)', () => {
  const now = new Date('2026-11-29T18:00:00Z'); // 1h sáng 30/11 giờ VN
  assert.equal(isCurrentPeriod('day', '2026-11-30', now), true);
  assert.equal(isCurrentPeriod('day', '2026-11-29', now), false);
  assert.equal(isCurrentPeriod('month', '2026-11', now), true);
  assert.equal(isCurrentPeriod('month', '2026-10', now), false);
});

test('teamTotals: cộng dồn cả nhóm', () => {
  assert.deepEqual(
    teamTotals([
      { postsCount: 2, votesCount: 5, commentsCount: 1 },
      { postsCount: 3, votesCount: 0, commentsCount: 4 },
    ]),
    { posts: 5, votes: 5, comments: 5 },
  );
});

test('peakHourText: khung giờ hoặc gạch khi chưa mở app', async () => {
  const { peakHourText } = await import('./collaborator-kpi.ts');
  assert.equal(peakHourText(20), '20h–21h');
  assert.equal(peakHourText(0), '0h–1h');
  assert.equal(peakHourText(null), '—');
});
