import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  NAV,
  analyticsTab,
  canOpenPath,
  itemAllowed,
  navItemForPath,
  screenIdForPath,
} from './nav.ts';

const access = (keys, isOwner = false) => ({
  can: (key) => isOwner || keys.includes(key),
  isOwner,
});
const ids = (acc) =>
  NAV.flatMap((group) => group.items)
    .filter((item) => itemAllowed(item, acc))
    .map((item) => item.id);

test('chưa biết quyền: chỉ mở được mục không cần quyền (trang chủ, bảo mật)', () => {
  assert.deepEqual(ids(null), ['A2', 'A7']);
});

test('Owner mở được toàn bộ menu', () => {
  assert.equal(ids(access([], true)).length, NAV.flatMap((g) => g.items).length);
});

test('C7 mở khi có 1 trong 2 quyền; G8 chỉ Owner dù có view_analytics', () => {
  assert.deepEqual(ids(access(['view_users'])), ['A2', 'A7', 'C7', 'C1']);
  assert.ok(ids(access(['reveal_anonymous_identity'])).includes('C7'));
  const analytics = ids(access(['view_analytics']));
  assert.ok(analytics.includes('G1'));
  assert.ok(!analytics.includes('G8'));
});

test('mọi mục trừ A2/A7 đều khai quyền — trang mới quên khai sẽ lộ ra đây', () => {
  const open = NAV.flatMap((group) => group.items).filter(
    (item) => !item.permission && !item.ownerOnly,
  );
  assert.deepEqual(
    open.map((item) => item.id),
    ['A2', 'A7'],
  );
});

test('navItemForPath: tiền tố dài nhất, bỏ dấu / cuối, trang chủ khớp chính xác', () => {
  assert.equal(navItemForPath('/admin-accounts/action-log')?.id, 'A4');
  assert.equal(navItemForPath('/admin-accounts/')?.id, 'A3');
  assert.equal(navItemForPath('/users/c1/abc')?.id, 'C1');
  assert.equal(navItemForPath('/')?.id, 'A2');
  assert.equal(navItemForPath('/no-access'), undefined);
  assert.equal(navItemForPath('/users/c10'), undefined);
});

test('canOpenPath: chặn trang thiếu quyền, cho qua trang ngoài menu và Owner', () => {
  const viewer = { isOwner: false, permissions: ['view_users'] };
  assert.equal(canOpenPath('/users/c1', viewer), true);
  assert.equal(canOpenPath('/system-config', viewer), false);
  assert.equal(
    canOpenPath('/analytics?tab=g8', { isOwner: false, permissions: ['view_analytics'] }),
    false,
  );
  assert.equal(
    canOpenPath('/analytics?days=7&tab=g7', { isOwner: false, permissions: ['view_analytics'] }),
    true,
  );
  assert.equal(canOpenPath('/no-access', viewer), true);
  assert.equal(canOpenPath('/admin-accounts/security', { isOwner: false, permissions: [] }), true);
  assert.equal(canOpenPath('/system-config', { isOwner: true, permissions: [] }), true);
});

test('thống kê G1–G8 chung 1 trang: tab đọc từ ?tab=, sai/thiếu thì về G1', () => {
  assert.equal(analyticsTab('g7'), 'G7');
  assert.equal(analyticsTab('G8'), 'G8');
  assert.equal(analyticsTab('g6'), 'G1');
  assert.equal(analyticsTab(null), 'G1');
  assert.equal(screenIdForPath('/analytics?tab=g7&days=30'), 'G7');
  assert.equal(screenIdForPath('/analytics'), 'G1');
  assert.equal(screenIdForPath('/analytics/'), 'G1');
  assert.equal(screenIdForPath('/analytics/product'), 'G10');
  assert.equal(screenIdForPath('/analytics/growth'), 'G11');
  assert.equal(screenIdForPath('/legal/f2?x=1'), 'F2');
  assert.equal(navItemForPath('/analytics?area=abc&tab=g5')?.id, 'G5');
});
