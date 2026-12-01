// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { searchTooShort } from './search-hint.ts';

test('chưa gõ hoặc từ 2 ký tự → không nhắc; 1 ký tự → nhắc gõ thêm', () => {
  assert.equal(searchTooShort(''), false);
  assert.equal(searchTooShort('   '), false);
  assert.equal(searchTooShort(' a '), true);
  assert.equal(searchTooShort('Hà'), false);
  assert.equal(searchTooShort('Lan'), false);
  assert.equal(searchTooShort('096'), false);
});
