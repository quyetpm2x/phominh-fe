import assert from 'node:assert/strict';
import { test } from 'node:test';

import { mediaSizes } from './post-media-layout.ts';

test('1 ảnh ngang: rộng hết cột, cao theo tỉ lệ', () => {
  assert.deepEqual(mediaSizes([1.5], 600), [{ width: 600, height: 400 }]);
});

test('1 ảnh dọc: cao tối đa bằng bề ngang, hẹp lại; quá dọc thì khung dừng ở 3:4', () => {
  assert.deepEqual(mediaSizes([0.5], 600), [{ width: 450, height: 600 }]);
});

test('nhiều ảnh: cùng chiều cao, ảnh hẹp nhất vẫn rộng ≥ 80% cột', () => {
  const sizes = mediaSizes([1, 1, 1, 1], 600);
  assert.ok(sizes.every((size) => size.height === sizes[0]?.height));
  assert.deepEqual(sizes[0], { width: 480, height: 480 });
});

test('trộn ảnh dọc và ngang: cả dãy thấp xuống để ảnh ngang nhất vừa cột', () => {
  const sizes = mediaSizes([0.75, 2], 600);
  assert.deepEqual(sizes, [
    { width: 225, height: 300 },
    { width: 600, height: 300 },
  ]);
});

test('tỉ lệ hỏng → mặc định 0.8', () => {
  assert.deepEqual(mediaSizes([Number.NaN], 400), [{ width: 320, height: 400 }]);
});
