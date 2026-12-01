// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatIntegerInput, parseConfigInteger } from './config-number.ts';

test('số nguyên thường và có phân tách hàng nghìn', () => {
  assert.equal(parseConfigInteger('42'), 42);
  assert.equal(parseConfigInteger(' 0 '), 0);
  assert.equal(parseConfigInteger('50.000.000'), 50_000_000);
  assert.equal(parseConfigInteger('1,000'), 1000);
  assert.equal(parseConfigInteger('2 500'), 2500);
});

test('ô trống, chữ, số lẻ, số âm không hợp lệ', () => {
  for (const text of ['', '   ', 'abc', '1.5', '-3', '1.00', '12.34.567', '1e6']) {
    assert.equal(parseConfigInteger(text), null, text);
  }
});

test('vượt giới hạn số nguyên an toàn thì từ chối', () => {
  assert.equal(parseConfigInteger('99999999999999999999'), null);
});

test('formatIntegerInput: chèn dấu chấm hàng nghìn khi gõ', () => {
  assert.deepEqual(formatIntegerInput('1200000', 7), { text: '1.200.000', caret: 9 });
  assert.deepEqual(formatIntegerInput('', 0), { text: '', caret: 0 });
  assert.deepEqual(formatIntegerInput('12a3', 4), { text: '123', caret: 3 });
});

test('formatIntegerInput: gõ chen giữa số — con trỏ đứng sau chữ số vừa gõ', () => {
  // "1.200|.000" gõ thêm "0" thành "1.2000|.000", tức 12.000.000, con trỏ sau chữ số thứ 5.
  assert.deepEqual(formatIntegerInput('1.2000.000', 6), { text: '12.000.000', caret: 6 });
});

test('formatIntegerInput: xoá dấu chấm / bỏ số 0 đầu', () => {
  assert.deepEqual(formatIntegerInput('1200.000', 1), { text: '1.200.000', caret: 1 });
  assert.deepEqual(formatIntegerInput('0012', 4), { text: '12', caret: 2 });
  assert.deepEqual(formatIntegerInput('0', 1), { text: '0', caret: 1 });
});
