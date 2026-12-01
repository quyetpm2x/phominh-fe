// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { actionDetails } from './action-log-details.ts';
import {
  actionsInCategory,
  describeAction,
  groupByDay,
  shortId,
  targetLabel,
} from './action-log-format.ts';

test('mã thao tác → câu tiếng Việt; trạng thái tài khoản theo trạng thái mới', () => {
  assert.equal(describeAction({ action: 'hide_post', metadata: null }).label, 'Ẩn bài đăng');
  assert.equal(
    describeAction({ action: 'set_account_status', metadata: { status: 'banned' } }).label,
    'Khoá tài khoản',
  );
  assert.equal(
    describeAction({ action: 'set_account_status', metadata: { status: 'active' } }).tone,
    'ok',
  );
  const unknown = describeAction({ action: 'brand_new_action', metadata: null });
  assert.deepEqual([unknown.label, unknown.category], ['brand_new_action', 'other']);
});

test('đối tượng và ID', () => {
  assert.equal(targetLabel('user'), 'Người dùng');
  assert.equal(targetLabel('weird'), 'weird');
  assert.equal(targetLabel(null), null);
  assert.equal(shortId('88eebfdf-a5d4-4c3f-9850-63655c295395'), '88eebfdf…');
  assert.equal(shortId('rewardMonthlyPool'), 'rewardMonthlyPool');
});

test('chi tiết từ metadata', () => {
  assert.deepEqual(actionDetails('update_config', { from: 100, to: 200 }), [
    { label: 'Giá trị', value: '100 → 200' },
  ]);
  assert.deepEqual(actionDetails('update_admin_permissions', { permissionKeys: [] }), [
    { label: '0 quyền', value: 'Không còn quyền nào' },
  ]);
  assert.equal(
    actionDetails('send_broadcast', { title: 'A', body: 'B', recipients: 8779 })[2].value,
    '8.779',
  );
  assert.deepEqual(actionDetails('set_account_status', { status: 'banned', reason: 'x' }), []);
  assert.deepEqual(actionDetails('hide_post', null), []);
  assert.deepEqual(
    actionDetails('report_group_decision', {
      reportId: 'r1',
      status: 'dismissed',
      groupCount: 1999,
      contentRemoved: false,
    }),
    [
      { label: 'Quyết định', value: 'Bác báo cáo' },
      { label: 'Số báo cáo khác trong nhóm', value: '1.999' },
      { label: 'Gỡ / ẩn nội dung', value: 'Không' },
    ],
  );
  assert.equal(
    describeAction({ action: 'report_group_decision', metadata: null }).label,
    'Xử lý cả nhóm báo cáo',
  );
});

test('chữ để tìm gồm admin, thao tác, đối tượng, lý do; gom theo ngày', () => {
  const log = {
    id: '1',
    action: 'set_account_status',
    targetType: 'user',
    targetId: 'abc',
    metadata: { status: 'banned', reason: 'Spam quảng cáo' },
    createdAt: '2026-11-27T05:00:00Z',
    adminName: 'quyetnv',
    adminEmail: 'q@x.vn',
  };
  assert.equal(describeAction(log).category, 'users');
  assert.ok(actionsInCategory('users').includes('set_account_status'));
  assert.ok(actionsInCategory('users').includes('revoke_session'));
  assert.deepEqual(actionsInCategory('notify'), ['send_broadcast']);
  assert.deepEqual(actionsInCategory('other'), []);
  const now = new Date('2026-11-27T12:00:00+07:00');
  const groups = groupByDay(
    [
      { createdAt: new Date('2026-11-27T09:00:00+07:00').toISOString() },
      { createdAt: new Date('2026-11-26T09:00:00+07:00').toISOString() },
      { createdAt: new Date('2026-11-05T09:00:00+07:00').toISOString() },
      { createdAt: new Date('2026-11-05T08:00:00+07:00').toISOString() },
    ],
    now,
  );
  assert.deepEqual(
    groups.map((g) => [g.label, g.detail, g.items.length]),
    [
      ['Hôm nay', 'Thứ Sáu, 27/11', 1],
      ['Hôm qua', 'Thứ Năm, 26/11', 1],
      ['Thứ Năm, 5/11/2026', '', 2],
    ],
  );
});
