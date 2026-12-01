// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { stickerLabel } from './sticker-label.ts';

test('không có sticker thì trả null', () => {
  assert.equal(stickerLabel(null), null);
  assert.equal(stickerLabel(undefined), null);
  assert.equal(stickerLabel(''), null);
});

test('emoji tĩnh/động đổi codepoint thành ký tự', () => {
  assert.equal(stickerLabel('emoji:1f44d'), 'Sticker 👍');
  assert.equal(stickerLabel('emoji-anim:1f44d_1f3fd'), 'Sticker 👍🏽');
});

test('GIPHY giữ id để tra cứu', () => {
  assert.equal(stickerLabel('giphy:abc123'), 'Sticker GIPHY (abc123)');
});

test('id lạ vẫn báo là sticker', () => {
  assert.equal(stickerLabel('emoji:zz'), 'Sticker');
});
