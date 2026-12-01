// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { localPhoneDigits, queryMatchesUser } from './lookup-match.ts';

const user = { id: '0b6f2c1e-1111-4a2b-9c3d-123456789abc', phoneNumber: '+84969534672' };

test('SĐT nhiều dạng về cùng 10 số', () => {
  assert.equal(localPhoneDigits('0969 534 672'), '0969534672');
  assert.equal(localPhoneDigits('+84 969-534-672'), '0969534672');
  assert.equal(localPhoneDigits('84969534672'), '0969534672');
  assert.equal(localPhoneDigits('abc'), null);
});

test('trùng người đang hiển thị theo SĐT hoặc mã (không phân biệt hoa thường)', () => {
  assert.equal(queryMatchesUser('0969 534 672', user), true);
  assert.equal(queryMatchesUser(user.id.toUpperCase(), user), true);
});

test('người khác hoặc từ khoá rỗng → không trùng', () => {
  assert.equal(queryMatchesUser('0969 534 673', user), false);
  assert.equal(queryMatchesUser('   ', user), false);
});
