import assert from 'node:assert/strict';
import { test } from 'node:test';

import { avatarInitial, avatarTone, formatVnPhone } from './user-list-format.ts';

test('formatVnPhone: +84 → 0, nhịp 4-3-3; số lạ giữ nguyên', () => {
  assert.equal(formatVnPhone('+84969534674'), '0969 534 674');
  assert.equal(formatVnPhone('0342325595'), '0342 325 595');
  assert.equal(formatVnPhone('+1555'), '+1555');
});

test('avatarInitial: chữ đầu của từ cuối; tên số lấy 2 số cuối', () => {
  assert.equal(avatarInitial('Nguyễn Văn An'), 'A');
  assert.equal(avatarInitial('Cư dân Phố Mình'), 'M');
  assert.equal(avatarInitial('Nguyen Van 0969534674'), '74');
  assert.equal(avatarInitial('ygsgfdhjvg'), 'Y');
  assert.equal(avatarInitial('  '), '?');
});

test('avatarTone: cố định theo id, nằm trong khoảng', () => {
  assert.equal(avatarTone('abc', 5), avatarTone('abc', 5));
  for (const id of ['a', 'bb', 'uuid-1', 'uuid-2']) {
    const tone = avatarTone(id, 5);
    assert.ok(tone >= 0 && tone < 5);
  }
});
