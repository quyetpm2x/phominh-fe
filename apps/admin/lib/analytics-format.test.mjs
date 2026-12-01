// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatVnd, funnelItems, shareOf } from './analytics-format.ts';

test('funnelItems: % so với bước đầu + % đi tiếp sang bước sau', () => {
  const items = funnelItems([
    { label: 'Đăng ký', count: 200, percentOfFirst: 100 },
    { label: 'Đặt Nhà', count: 150, percentOfFirst: 75 },
    { label: 'Đăng bài', count: 30, percentOfFirst: 15 },
  ]);
  assert.deepEqual(items[0], {
    label: 'Đăng ký',
    value: '200 · 100%',
    ratio: 1,
    note: '75% đi tiếp sang bước sau',
  });
  assert.equal(items[1].note, '20% đi tiếp sang bước sau');
  assert.equal(items[2].note, undefined);
  assert.equal(items[2].ratio, 0.15);
});

test('funnelItems: bước đầu 0 người → không có % đi tiếp', () => {
  const items = funnelItems([
    { label: 'A', count: 0, percentOfFirst: null },
    { label: 'B', count: 0, percentOfFirst: null },
  ]);
  assert.equal(items[0].note, undefined);
  assert.equal(items[0].value, '0');
});

test('formatVnd / shareOf', () => {
  assert.equal(formatVnd(12500), '12.500đ');
  assert.equal(shareOf(1, 4), 0.25);
  assert.equal(shareOf(1, 0), 0);
});
