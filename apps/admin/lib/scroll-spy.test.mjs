// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { pickActiveSection } from './scroll-spy.ts';

const at = (...tops) => tops.map((top, i) => ({ id: `s${i}`, top }));

test('chưa cuộn: nhóm đầu tiên', () => {
  assert.equal(pickActiveSection(at(20, 400, 900), 96, false), 's0');
});

test('nhóm cuối cùng có mép trên đã qua vạch', () => {
  assert.equal(pickActiveSection(at(-500, 60, 700), 96, false), 's1');
  assert.equal(pickActiveSection(at(-900, -300, 96), 96, false), 's2');
});

test('cuộn chạm đáy: chọn nhóm cuối dù chưa chạm vạch', () => {
  assert.equal(pickActiveSection(at(-900, -100, 300), 96, true), 's2');
});

test('không có nhóm nào', () => {
  assert.equal(pickActiveSection([], 96, false), null);
});
