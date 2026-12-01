// Chạy: pnpm test (node --test).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { sortQueues } from './work-queue-sort.ts';

const ago = (days) => new Date(Date.now() - days * 86_400_000).toISOString();
const items = [
  { id: 'B2', count: 0, oldestAt: null },
  { id: 'I1', count: 2, oldestAt: ago(2) },
  { id: 'B1', count: 5, oldestAt: ago(3) },
  { id: 'F2', count: 1, oldestAt: ago(29) },
  { id: 'B6', count: 0, oldestAt: null },
];
const ids = (list) => list.map((item) => item.id);

test('chờ lâu nhất trước, mục không có việc xuống cuối theo mã', () => {
  assert.deepEqual(ids(sortQueues(items, 'oldest', 'all')), ['F2', 'B1', 'I1', 'B2', 'B6']);
});

test('nhiều việc nhất trước', () => {
  assert.deepEqual(ids(sortQueues(items, 'count', 'all')), ['B1', 'I1', 'F2', 'B2', 'B6']);
});

test('theo mã màn hình', () => {
  assert.deepEqual(ids(sortQueues(items, 'id', 'all')), ['B1', 'B2', 'B6', 'F2', 'I1']);
});

test('chỉ mục đang chờ: bỏ mục 0 việc, không đổi mảng gốc', () => {
  assert.deepEqual(ids(sortQueues(items, 'oldest', 'pending')), ['F2', 'B1', 'I1']);
  assert.equal(items[0].id, 'B2');
});
