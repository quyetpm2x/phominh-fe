// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { collapseUnchanged, diffLines, diffStats } from './text-diff.ts';

const types = (lines) => lines.map((l) => `${l.type[0]}:${l.text}`);

test('giống hệt: toàn dòng giữ nguyên', () => {
  assert.deepEqual(types(diffLines('a\nb', 'a\nb')), ['s:a', 's:b']);
});

test('sửa 1 dòng giữa: bỏ dòng cũ, thêm dòng mới', () => {
  const lines = diffLines('a\nb\nc', 'a\nB\nc');
  assert.deepEqual(types(lines), ['s:a', 'd:b', 'a:B', 's:c']);
  assert.deepEqual(diffStats(lines), { added: 1, removed: 1 });
});

test('thêm cuối / bỏ đầu', () => {
  assert.deepEqual(types(diffLines('a', 'a\nb')), ['s:a', 'a:b']);
  assert.deepEqual(types(diffLines('x\na', 'a')), ['d:x', 's:a']);
});

test('văn bản quá dài thì không so', () => {
  const big = Array.from({ length: 3001 }, (_, i) => String(i)).join('\n');
  assert.equal(diffLines(big, 'a'), null);
});

test('thu gọn đoạn dài không đổi, giữ 2 dòng quanh chỗ đổi', () => {
  const before = ['1', '2', '3', '4', '5', '6', '7', '8', 'x', '9'].join('\n');
  const after = ['1', '2', '3', '4', '5', '6', '7', '8', 'y', '9'].join('\n');
  const chunks = collapseUnchanged(diffLines(before, after));
  assert.deepEqual(
    chunks.map((c) => `${c.kind}:${c.lines.length}`),
    ['collapsed:6', 'lines:5'],
  );
});

test('không có thay đổi: thu gọn cả văn bản', () => {
  const same = Array.from({ length: 10 }, (_, i) => String(i)).join('\n');
  const chunks = collapseUnchanged(diffLines(same, same));
  assert.deepEqual(
    chunks.map((c) => c.kind),
    ['collapsed'],
  );
});
