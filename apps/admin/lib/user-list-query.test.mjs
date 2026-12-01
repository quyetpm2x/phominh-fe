import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DEFAULT_USER_FILTER, isFiltering, userListPath } from './user-list-query.ts';

test('mặc định: chỉ có số trang', () => {
  assert.equal(userListPath(DEFAULT_USER_FILTER, 1), '/api/admin/users?page=1');
  assert.equal(isFiltering(DEFAULT_USER_FILTER), false);
});

test('ghép đủ lọc + sắp xếp, bỏ khoảng trắng thừa', () => {
  const filter = {
    query: ' An ',
    status: 'banned',
    collaborator: true,
    joined: '7d',
    sort: 'trusters',
  };
  const params = new URL(userListPath(filter, 3), 'http://x').searchParams;
  assert.equal(params.get('page'), '3');
  assert.equal(params.get('query'), 'An');
  assert.equal(params.get('status'), 'banned');
  assert.equal(params.get('collaborator'), 'true');
  assert.equal(params.get('joined'), '7d');
  assert.equal(params.get('sort'), 'trusters');
  assert.equal(isFiltering(filter), true);
});

test('chỉ đổi sắp xếp thì không tính là đang lọc', () => {
  assert.equal(isFiltering({ ...DEFAULT_USER_FILTER, sort: 'posts' }), false);
});
