import assert from 'node:assert/strict';
import { test } from 'node:test';

import { durationLabel, mediaKindOf, pickMediaFiles, SEED_MAX_VIDEO_BYTES } from './seed-media.ts';

const file = (name, type = 'image/jpeg', size = 1000) => ({ name, type, size });

test('nhận ảnh và video hợp lệ, giữ thứ tự kèm loại', () => {
  const { accepted, error } = pickMediaFiles(
    [file('a'), file('v.mp4', 'video/mp4'), file('m.mov', 'video/quicktime')],
    0,
  );
  assert.deepEqual(
    accepted.map((a) => [a.file.name, a.kind]),
    [
      ['a', 'image'],
      ['v.mp4', 'video'],
      ['m.mov', 'video'],
    ],
  );
  assert.equal(error, null);
});

test('loại sai định dạng, ảnh > 10 MB, video > 150 MB', () => {
  const { accepted, error } = pickMediaFiles(
    [
      file('x.gif', 'image/gif'),
      file('big.jpg', 'image/jpeg', 11 * 1024 * 1024),
      file('big.mp4', 'video/mp4', SEED_MAX_VIDEO_BYTES + 1),
      file('ok.mp4', 'video/mp4', 50 * 1024 * 1024),
    ],
    0,
  );
  assert.deepEqual(
    accepted.map((a) => a.file.name),
    ['ok.mp4'],
  );
  assert.match(error, /x\.gif/);
});

test('không vượt quá 6 mục tính cả mục đã có', () => {
  const { accepted, error } = pickMediaFiles([file('a'), file('b'), file('c')], 4);
  assert.equal(accepted.length, 2);
  assert.equal(error, 'Mỗi bài tối đa 6 ảnh / video.');
});

test('mediaKindOf / durationLabel', () => {
  assert.equal(mediaKindOf('video/quicktime'), 'video');
  assert.equal(mediaKindOf('application/pdf'), null);
  assert.equal(durationLabel(65_400), '1:05');
  assert.equal(durationLabel(180_000), '3:00');
});
