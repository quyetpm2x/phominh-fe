// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { countLabel } from './total-count.ts';

test('đếm đủ: số có dấu chấm ngăn nghìn; thiếu kind coi như đếm đủ', () => {
  assert.equal(countLabel(1234, 'exact'), '1.234');
  assert.equal(countLabel(0), '0');
});

test('đếm dừng ở trần → "hơn 10.000"', () => {
  assert.equal(countLabel(10_000, 'atLeast'), 'hơn 10.000');
});

test('ước lượng: làm tròn nghìn, từ 1 triệu thì theo triệu', () => {
  assert.equal(countLabel(12_345, 'estimate'), 'khoảng 12.000');
  assert.equal(countLabel(1_234_567, 'estimate'), 'khoảng 1,2 triệu');
});
