// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  closesInLabel,
  currentVnPeriod,
  leaderboardQuery,
  periodLabel,
  vnDate,
} from './leaderboard-format.ts';

const CLOSES = '2026-11-30T17:00:00Z'; // 0h 1/12 giờ VN

test('tên kỳ', () => {
  assert.equal(periodLabel('2026-10'), 'Tháng 10/2026');
});

test('còn bao nhiêu ngày tới lúc kỳ đóng, theo ngày lịch VN', () => {
  assert.equal(closesInLabel(CLOSES, new Date('2026-11-29T09:00:00Z')), 'Còn 1 ngày');
  assert.equal(closesInLabel(CLOSES, new Date('2026-11-30T03:00:00Z')), 'Kết thúc tối nay');
  // 23:30 VN 29/11 vẫn là ngày 29.
  assert.equal(closesInLabel(CLOSES, new Date('2026-11-29T16:30:00Z')), 'Còn 1 ngày');
});

test('ngày theo giờ VN', () => {
  assert.equal(vnDate(CLOSES), '01/12/2026');
});

test('kỳ đang chạy theo giờ VN: 23:30 VN 30/11 vẫn là 2026-11, 00:30 VN 1/12 đã sang 2026-12', () => {
  assert.equal(currentVnPeriod(new Date('2026-11-30T16:30:00Z')), '2026-11');
  assert.equal(currentVnPeriod(new Date('2026-11-30T17:30:00Z')), '2026-12');
});

test('leaderboardQuery: chỉ gửi phần khác mặc định', () => {
  assert.equal(leaderboardQuery({ search: '', reward: 'all' }, 1), '');
  assert.equal(
    leaderboardQuery({ search: ' huong ', reward: 'rewarded' }, 2),
    'page=2&q=huong&reward=rewarded',
  );
});
