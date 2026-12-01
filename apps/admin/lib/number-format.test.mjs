// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatCount, formatVnd } from './number-format.ts';

test('số lớn có dấu chấm ngăn cách hàng nghìn', () => {
  assert.equal(formatCount(1234567), '1.234.567');
});

test('0 và số nhỏ giữ nguyên', () => {
  assert.equal(formatCount(0), '0');
  assert.equal(formatCount(42), '42');
});

test('số thập phân dùng dấu phẩy', () => {
  assert.equal(formatCount(1.5), '1,5');
});

test('formatVnd: nhóm hàng nghìn + hậu tố đ như app mobile', () => {
  assert.equal(formatVnd(12500), '12.500đ');
  assert.equal(formatVnd(2_500_000), '2.500.000đ');
  assert.equal(formatVnd(0), '0đ');
});
