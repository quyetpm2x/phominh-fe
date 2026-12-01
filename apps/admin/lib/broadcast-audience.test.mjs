// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addPicked,
  audienceReady,
  broadcastAudience,
  MAX_PICKED_USERS,
} from './broadcast-audience.ts';

test('chế độ người nhận → payload gửi backend', () => {
  assert.deepEqual(broadcastAudience('all', 'area-1', ['u1']), {});
  assert.deepEqual(broadcastAudience('area', 'area-1', ['u1']), { pilotAreaId: 'area-1' });
  assert.deepEqual(broadcastAudience('users', 'area-1', ['u1', 'u2']), { userIds: ['u1', 'u2'] });
});

test('đủ thông tin người nhận mới xem trước/gửi được', () => {
  assert.equal(audienceReady('all', '', 0), true);
  assert.equal(audienceReady('area', '', 0), false);
  assert.equal(audienceReady('area', 'area-1', 0), true);
  assert.equal(audienceReady('users', '', 0), false);
  assert.equal(audienceReady('users', '', 1), true);
});

test('thêm người: không trùng, không vượt trần', () => {
  const a = { id: 'a' };
  assert.deepEqual(addPicked([], a), [a]);
  assert.deepEqual(addPicked([a], { id: 'a' }), [a]);
  const full = Array.from({ length: MAX_PICKED_USERS }, (_, i) => ({ id: `u${i}` }));
  assert.equal(addPicked(full, { id: 'new' }).length, MAX_PICKED_USERS);
});
