// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { eraseOtp, fillOtp, groupSecret, isCompleteOtp } from './totp-format.ts';

test('chia khoá thành nhóm 4 ký tự', () => {
  assert.equal(groupSecret('X6YOJXN744C5ZQGM'), 'X6YO JXN7 44C5 ZQGM');
  assert.equal(groupSecret('ABCDEF'), 'ABCD EF');
  assert.equal(groupSecret(' AB CD '), 'ABCD');
  assert.equal(groupSecret(''), '');
});

test('mã đủ 6 chữ số', () => {
  assert.equal(isCompleteOtp('123456'), true);
  assert.equal(isCompleteOtp('12345'), false);
});

test('6 ô mã: gõ, dán, điền vào chỗ trống đầu tiên', () => {
  assert.deepEqual(fillOtp('', 0, '1'), { value: '1', focus: 1 });
  assert.deepEqual(fillOtp('12', 4, '3'), { value: '123', focus: 3 });
  assert.deepEqual(fillOtp('', 0, '123 456'), { value: '123456', focus: 5 });
  assert.deepEqual(fillOtp('123456', 2, '9'), { value: '129456', focus: 3 });
  assert.deepEqual(fillOtp('12', 2, 'a'), { value: '12', focus: 2 });
  assert.deepEqual(fillOtp('1', 1, '23456789'), { value: '123456', focus: 5 });
});

test('6 ô mã: backspace xoá tại chỗ hoặc lùi về ô trước', () => {
  assert.deepEqual(eraseOtp('123', 1), { value: '13', focus: 1 });
  assert.deepEqual(eraseOtp('123', 3), { value: '12', focus: 2 });
  assert.deepEqual(eraseOtp('', 0), { value: '', focus: 0 });
});
