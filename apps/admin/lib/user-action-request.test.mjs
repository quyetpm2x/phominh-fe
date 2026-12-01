import assert from 'node:assert/strict';
import { test } from 'node:test';

import { minReasonLength, requiredPermission, userActionRequest } from './user-action-request.ts';

const NOW = Date.UTC(2026, 10, 27, 0, 0);

test('hạn chế 7 ngày: PATCH status kèm lý do và hạn tính từ lúc bấm', () => {
  const action = {
    kind: 'status',
    status: 'restricted',
    restrictDays: 7,
    label: 'x',
    needsReason: true,
  };
  assert.deepEqual(userActionRequest('u1', action, '  spam  ', NOW), {
    path: '/api/admin/users/u1/status',
    method: 'PATCH',
    body: { status: 'restricted', reason: 'spam', restrictedUntil: '2026-12-04T00:00:00.000Z' },
  });
  assert.equal(minReasonLength(action), 1);
});

test('mở lại: không gửi lý do trống, không có hạn', () => {
  const action = { kind: 'status', status: 'active', label: 'Mở lại', needsReason: false };
  assert.deepEqual(userActionRequest('u1', action, ' ', NOW).body, { status: 'active' });
  assert.equal(minReasonLength(action), 0);
});

test('đăng xuất mọi thiết bị: DELETE sessions, lý do ≥ 5 ký tự', () => {
  const action = { kind: 'sessions', label: 'x', danger: true, needsReason: true };
  assert.deepEqual(userActionRequest('u 1', action, 'mất máy', NOW), {
    path: '/api/admin/users/u%201/sessions',
    method: 'DELETE',
    body: { reason: 'mất máy' },
  });
  assert.equal(minReasonLength(action), 5);
});

test('cộng tác viên: đánh dấu = POST, bỏ = DELETE', () => {
  const on = { kind: 'collaborator', on: true, label: 'x', needsReason: false };
  const off = { ...on, on: false };
  assert.deepEqual(userActionRequest('u1', on, '', NOW), {
    path: '/api/admin/collaborators',
    method: 'POST',
    body: { userId: 'u1' },
  });
  assert.deepEqual(userActionRequest('u1', off, '', NOW), {
    path: '/api/admin/collaborators/u1',
    method: 'DELETE',
  });
});

test('requiredPermission khớp quyền của route backend', () => {
  assert.equal(
    requiredPermission({ kind: 'status', status: 'banned', label: 'x', needsReason: true }),
    'manage_user_lock',
  );
  assert.equal(
    requiredPermission({ kind: 'sessions', label: 'x', danger: true, needsReason: true }),
    'manage_user_sessions',
  );
  assert.equal(
    requiredPermission({ kind: 'collaborator', on: true, label: 'x', needsReason: false }),
    'manage_collaborators',
  );
});
