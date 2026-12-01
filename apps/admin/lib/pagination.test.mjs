// Chạy: pnpm test (node --test).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { clampPage, pageFromParam, pageItems } from './pagination.ts';

const show = (page, total) => pageItems(page, total).map((p) => (p === 'gap' ? '…' : p)).join(' ');

test('ít trang: hiện hết, không có …', () => {
  assert.equal(show(1, 1), '1');
  assert.equal(show(3, 7), '1 2 3 4 5 6 7');
});

test('đầu danh sách: 1 2 3 4 5 … cuối', () => {
  assert.equal(show(1, 294), '1 2 3 4 5 … 294');
  assert.equal(show(4, 294), '1 2 3 4 5 … 294');
});

test('giữa: 1 … trước hiện tại sau … cuối', () => {
  assert.equal(show(50, 294), '1 … 49 50 51 … 294');
});

test('cuối danh sách: 1 … 5 trang cuối', () => {
  assert.equal(show(294, 294), '1 … 290 291 292 293 294');
  assert.equal(show(291, 294), '1 … 290 291 292 293 294');
});

test('số trang vừa phải: đủ 2 đầu, … ở giữa', () => {
  assert.equal(show(5, 10), '1 … 4 5 6 … 10');
  assert.equal(show(4, 8), '1 2 3 4 5 … 8');
  assert.equal(show(5, 8), '1 … 4 5 6 7 8');
});

test('trang ngoài khoảng bị kẹp về hợp lệ', () => {
  assert.equal(clampPage(0, 10), 1);
  assert.equal(clampPage(99, 10), 10);
  assert.equal(clampPage(Number.NaN, 10), 1);
  assert.equal(show(99, 10), '1 … 6 7 8 9 10');
});

test('đọc ?page= từ URL', () => {
  assert.equal(pageFromParam('3'), 3);
  assert.equal(pageFromParam(null), 1);
  assert.equal(pageFromParam('0'), 1);
  assert.equal(pageFromParam('-2'), 1);
  assert.equal(pageFromParam('2.5'), 1);
  assert.equal(pageFromParam('abc'), 1);
});
