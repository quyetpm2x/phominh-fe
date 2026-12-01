// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { appendPage, patchPost, postedAt, postsPath, totalLabel } from './post-list.ts';

const page = (ids, extra = {}) => ({
  items: ids.map((id) => ({ id, status: 'active' })),
  nextCursor: 'c1',
  total: 40,
  totalKind: 'exact',
  ...extra,
});

test('postsPath: thứ tự tham số cố định, bỏ trống / khoảng trắng, kèm con trỏ', () => {
  assert.equal(postsPath({}), '/api/admin/posts');
  assert.equal(
    postsPath({ search: '  đèn ', topic: 'tin-xom', status: 'active', postType: '' }),
    '/api/admin/posts?status=active&topic=tin-xom&search=%C4%91%C3%A8n',
  );
  assert.equal(
    postsPath({ status: 'removed' }, 'abc'),
    '/api/admin/posts?status=removed&cursor=abc',
  );
});

test('appendPage: nối trang, giữ tổng trang đầu, bỏ trùng, cập nhật con trỏ', () => {
  const merged = appendPage(
    page(['a', 'b']),
    page(['b', 'c'], { nextCursor: null, total: null, totalKind: null }),
  );
  assert.deepEqual(
    merged.items.map((i) => i.id),
    ['a', 'b', 'c'],
  );
  assert.equal(merged.nextCursor, null);
  assert.equal(merged.total, 40);
  assert.equal(merged.totalKind, 'exact');
});

test('patchPost: cập nhật tại chỗ; không còn khớp tab trạng thái thì bỏ và trừ tổng', () => {
  const updated = { id: 'b', status: 'removed' };
  assert.equal(patchPost(page(['a', 'b']), updated, undefined).items[1].status, 'removed');
  const filtered = patchPost(page(['a', 'b']), updated, 'active');
  assert.deepEqual(
    filtered.items.map((i) => i.id),
    ['a'],
  );
  assert.equal(filtered.total, 39);
  assert.equal(
    patchPost(
      page(['a'], { totalKind: 'atLeast', total: 10000 }),
      { id: 'a', status: 'removed' },
      'active',
    ).total,
    10000,
  );
});

test('totalLabel theo loại tổng', () => {
  assert.equal(totalLabel(504, 'exact'), '504 bài đăng');
  assert.equal(totalLabel(1_234_567, 'estimate'), 'khoảng 1,2 triệu bài đăng');
  assert.equal(totalLabel(248_600, 'estimate'), 'khoảng 249.000 bài đăng');
  assert.equal(totalLabel(10_000, 'atLeast'), 'hơn 10.000 bài đăng');
  assert.equal(totalLabel(null, null), '');
});

test('postedAt: cùng năm bỏ năm, khác năm giữ năm, giờ Việt Nam', () => {
  const now = new Date('2026-11-29T05:00:00Z');
  assert.deepEqual(postedAt('2026-11-28T17:30:00Z', now), { date: '29/11', time: '00:30' });
  assert.deepEqual(postedAt('2025-03-02T01:05:00Z', now), { date: '02/03/2025', time: '08:05' });
});
