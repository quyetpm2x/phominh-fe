// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  EMPTY_LOCKED_FILTERS,
  isLockedNarrowed,
  lockedUsersPath,
  mergeLockedFilters,
} from './locked-users-query.ts';

const f = (patch) => ({ ...EMPTY_LOCKED_FILTERS, ...patch });

test('đường dẫn: bỏ tham số rỗng, trang 1 không ghi', () => {
  assert.equal(lockedUsersPath(EMPTY_LOCKED_FILTERS, 1), '/api/admin/locked-users');
  assert.equal(
    lockedUsersPath(f({ status: 'banned' }), 2),
    '/api/admin/locked-users?status=banned&page=2',
  );
  assert.equal(
    lockedUsersPath(f({ status: 'restricted', search: ' Nguyễn An ', duration: 'expiring' }), 1),
    '/api/admin/locked-users?status=restricted&search=Nguy%E1%BB%85n+An&duration=expiring',
  );
  assert.equal(lockedUsersPath(f({ search: '   ' }), 1), '/api/admin/locked-users');
});

test('sang tab "Đã khoá" thì bỏ lọc thời hạn, tab khác giữ nguyên', () => {
  const timed = f({ duration: 'timed', search: 'an' });
  assert.deepEqual(
    mergeLockedFilters(timed, { status: 'banned' }),
    f({ status: 'banned', search: 'an' }),
  );
  assert.deepEqual(mergeLockedFilters(timed, { status: 'restricted' }), {
    ...timed,
    status: 'restricted',
  });
});

test('thu hẹp = có ô tìm hoặc thời hạn (tab không tính)', () => {
  assert.equal(isLockedNarrowed(f({ status: 'banned' })), false);
  assert.equal(isLockedNarrowed(f({ search: '  ' })), false);
  assert.equal(isLockedNarrowed(f({ search: '0901' })), true);
  assert.equal(isLockedNarrowed(f({ duration: 'indefinite' })), true);
});
