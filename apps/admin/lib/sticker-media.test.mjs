/* eslint-env node, es2022 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { stickerMediaView } from './sticker-media.ts';

test('sticker GIPHY (có tiền tố hoặc id trần) → link ảnh dựng từ id', () => {
  const view = {
    kind: 'giphy',
    src: 'https://media.giphy.com/media/c719zh3axgpl1mk09x/200.webp',
    alt: 'Sticker GIPHY',
  };
  assert.deepEqual(stickerMediaView('giphy:c719zh3axgpl1mk09x'), view);
  assert.deepEqual(stickerMediaView('c719zh3axgpl1mk09x'), view);
});

test('emoji tĩnh → ký tự emoji, không có ảnh động', () => {
  assert.deepEqual(stickerMediaView('emoji:1f600'), {
    kind: 'emoji',
    char: '😀',
    alt: 'Sticker 😀',
    animatedSrc: null,
  });
  assert.equal(stickerMediaView('emoji:1f44d_1f3fd')?.char, '👍🏽');
});

test('emoji động và id cũ "noto…" → kèm ảnh webp đóng gói sẵn', () => {
  assert.equal(stickerMediaView('emoji-anim:1f525')?.animatedSrc, '/animated-emoji/1f525.webp');
  assert.equal(stickerMediaView('noto1f525')?.animatedSrc, '/animated-emoji/1f525.webp');
});

test('không có mã hoặc mã sai định dạng → null', () => {
  assert.equal(stickerMediaView(null), null);
  assert.equal(stickerMediaView(''), null);
  assert.equal(stickerMediaView('emoji:xyz'), null);
  assert.equal(stickerMediaView('giphy:../../x'), null);
  assert.equal(stickerMediaView('la:1f600'), null);
});
