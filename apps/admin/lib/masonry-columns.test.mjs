// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { masonryColumns } from './masonry-columns.ts';

test('chia xoay vòng: đọc ngang từng hàng vẫn đúng thứ tự', () => {
  assert.deepEqual(masonryColumns([1, 2, 3, 4, 5], 2), [
    [1, 3, 5],
    [2, 4],
  ]);
  assert.deepEqual(masonryColumns([1, 2, 3, 4], 3), [[1, 4], [2], [3]]);
});

test('1 cột giữ nguyên danh sách; số cột không hợp lệ coi như 1', () => {
  assert.deepEqual(masonryColumns(['a', 'b'], 1), [['a', 'b']]);
  assert.deepEqual(masonryColumns(['a', 'b'], 0), [['a', 'b']]);
});

test('ít bài hơn số cột: cột thừa để trống', () => {
  assert.deepEqual(masonryColumns(['a'], 3), [['a'], [], []]);
});
