import assert from 'node:assert/strict';
import { test } from 'node:test';

import { grantBlockReason } from './permission-grant.ts';

const admin = { isOwner: false, can: (key) => ['seed_content', 'manage_admins'].includes(key) };

test('Owner và trạng thái chưa biết quyền: không khoá ô nào', () => {
  assert.equal(grantBlockReason('manage_admins', { isOwner: true, can: () => true }), null);
  assert.equal(grantBlockReason('manage_payouts', null), null);
});

test('admin thường: manage_admins chỉ Owner cấp, kể cả khi mình đang có', () => {
  assert.equal(grantBlockReason('manage_admins', admin), 'chỉ Owner cấp');
});

test('admin thường: chỉ cấp được quyền mình đang có', () => {
  assert.equal(grantBlockReason('seed_content', admin), null);
  assert.equal(grantBlockReason('manage_payouts', admin), 'bạn không có quyền này');
});
