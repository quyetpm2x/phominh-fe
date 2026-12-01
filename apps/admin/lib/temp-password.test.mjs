// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { generateTempPassword, TEMP_PASSWORD_LENGTH } from './temp-password.ts';

test('12 ký tự, không có ký tự dễ nhầm, mỗi lần một khác', () => {
  const a = generateTempPassword();
  const b = generateTempPassword();
  assert.equal(a.length, TEMP_PASSWORD_LENGTH);
  assert.match(a, /^[a-km-np-zA-HJ-NP-Z2-9]{12}$/);
  assert.notEqual(a, b);
});

test('lấy ký tự theo giá trị ngẫu nhiên được cấp', () => {
  const fixed = (bytes) => bytes.fill(0);
  assert.equal(generateTempPassword(fixed), 'aaaaaaaaaaaa');
});
