import assert from 'node:assert/strict';
import { test } from 'node:test';

import { actionLogQuery, presetRange, vnDay } from './action-log-query.ts';

const EMPTY = { q: '', actions: [], adminId: '', from: '', to: '' };

test('vnDay: ngày theo giờ VN (23h UTC đã là hôm sau ở VN)', () => {
  assert.equal(vnDay(new Date('2026-11-26T18:00:00Z')), '2026-11-27');
  assert.equal(vnDay(new Date('2026-11-26T16:59:00Z')), '2026-11-26');
  assert.equal(vnDay(new Date('2026-11-27T05:00:00Z'), 6), '2026-11-21');
});

test('presetRange: hôm nay / 7 ngày / 30 ngày / tất cả', () => {
  const now = new Date('2026-11-27T05:00:00Z');
  assert.deepEqual(presetRange('today', now), { from: '2026-11-27', to: '2026-11-27' });
  assert.deepEqual(presetRange('7d', now), { from: '2026-11-21', to: '2026-11-27' });
  assert.deepEqual(presetRange('30d', now), { from: '2026-10-29', to: '2026-11-27' });
  assert.deepEqual(presetRange('all', now), { from: '', to: '' });
});

test('actionLogQuery: không lọc → đường dẫn trơn', () => {
  assert.equal(actionLogQuery(EMPTY), '/api/admin/action-logs');
});

test('actionLogQuery: ghép đủ tham số, bỏ khoảng trắng thừa, kèm con trỏ', () => {
  const url = actionLogQuery(
    {
      q: ' spam ',
      actions: ['hide_post', 'hide_comment'],
      adminId: 'a1',
      from: '2026-11-01',
      to: '2026-11-27',
    },
    3,
  );
  const params = new URL(url, 'http://x').searchParams;
  assert.equal(params.get('q'), 'spam');
  assert.equal(params.get('actions'), 'hide_post,hide_comment');
  assert.equal(params.get('adminId'), 'a1');
  assert.equal(params.get('from'), '2026-11-01');
  assert.equal(params.get('to'), '2026-11-27');
  assert.equal(params.get('page'), '3');
  assert.equal(new URL(actionLogQuery(EMPTY, 1), 'http://x').searchParams.has('page'), false);
});

test('actionLogQuery: khoảng ngày nhập ngược thì đổi chỗ', () => {
  const params = new URL(
    actionLogQuery({ ...EMPTY, from: '2026-11-27', to: '2026-11-01' }),
    'http://x',
  ).searchParams;
  assert.equal(params.get('from'), '2026-11-01');
  assert.equal(params.get('to'), '2026-11-27');
});
