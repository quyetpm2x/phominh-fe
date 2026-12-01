// Chạy: pnpm test (node --test).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { anySending, audienceLabel, deliveryState, readRate } from './broadcast-history.ts';

test('audienceLabel', () => {
  assert.equal(audienceLabel({ audience: 'all_users', areaName: null, recipients: 10 }), 'Toàn bộ');
  assert.equal(audienceLabel({ audience: 'pilot_area', areaName: 'Hai Bà Trưng', recipients: 10 }), 'Khu Hai Bà Trưng');
  assert.equal(audienceLabel({ audience: 'users', areaName: null, recipients: 1200 }), '1.200 người được chọn');
});

test('deliveryState: đang gửi / lỗi / đủ / đợt cũ thiếu', () => {
  const base = { recipients: 5, delivered: 5, failed: 0, finished: true, legacy: false };
  assert.equal(deliveryState({ ...base, delivered: 2, finished: false }), 'sending');
  assert.equal(deliveryState({ ...base, delivered: 4, failed: 1 }), 'failed');
  assert.equal(deliveryState(base), 'done');
  assert.equal(deliveryState({ ...base, recipients: 8779, delivered: 60, legacy: true }), 'short');
});

test('anySending', () => {
  assert.equal(anySending([{ finished: true }, { finished: false }]), true);
  assert.equal(anySending([{ finished: true }]), false);
});

test('readRate', () => {
  assert.equal(readRate({ delivered: 60, read: 15 }), 25);
  assert.equal(readRate({ delivered: 0, read: 0 }), null);
});
