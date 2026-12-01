// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { lockActions } from './accountLockActions.ts';

const labels = (status) => lockActions(status).map((action) => action.label);

test('đang hoạt động: hạn chế 7/30 ngày hoặc khoá, không có Mở lại', () => {
  assert.deepEqual(labels('active'), ['Hạn chế 7 ngày', 'Hạn chế 30 ngày', 'Khoá vĩnh viễn']);
});

test('đang hạn chế: đổi thời hạn, khoá thẳng hoặc mở lại', () => {
  assert.deepEqual(labels('restricted'), [
    'Đổi thành hạn chế 7 ngày',
    'Đổi thành hạn chế 30 ngày',
    'Khoá vĩnh viễn',
    'Mở lại',
  ]);
});

test('đang khoá: chỉ Mở lại', () => {
  assert.deepEqual(labels('banned'), ['Mở lại']);
});

test('chỉ Mở lại là không cần lý do', () => {
  for (const status of ['active', 'restricted', 'banned']) {
    for (const action of lockActions(status)) {
      assert.equal(action.needsReason, action.status !== 'active');
    }
  }
});

// Ngày hết hạn cụ thể tính lúc gửi — xem user-action-request.test.mjs.
test('hạn chế có số ngày; khoá và mở lại không có thời hạn', () => {
  const [seven, thirty, ban, reopen] = lockActions('restricted');
  assert.equal(seven.restrictDays, 7);
  assert.equal(thirty.restrictDays, 30);
  assert.equal(ban.restrictDays, undefined);
  assert.equal(reopen.restrictDays, undefined);
});
