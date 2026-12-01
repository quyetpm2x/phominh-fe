import assert from 'node:assert/strict';
import { test } from 'node:test';

import { contentCounter, seedStatusPill } from './seed-post-list.ts';

test('seedStatusPill', () => {
  assert.deepEqual(seedStatusPill('removed'), { label: 'Đã gỡ', tone: 'bad' });
  assert.deepEqual(seedStatusPill('expired'), { label: 'Hết hạn', tone: 'neutral' });
  assert.equal(seedStatusPill('active'), null);
});

test('contentCounter định dạng số và báo khi gần chạm giới hạn', () => {
  assert.deepEqual(contentCounter(0, 2000), { text: '0 / 2.000', near: false });
  assert.deepEqual(contentCounter(1800, 2000), { text: '1.800 / 2.000', near: true });
});
