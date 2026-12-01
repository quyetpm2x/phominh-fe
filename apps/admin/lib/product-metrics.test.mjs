// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { productPath } from './product-metrics.ts';

test('productPath bỏ tham số trống / null, mã hoá ô tìm', () => {
  assert.equal(productPath('active-users', {}), '/api/admin/analytics/product/active-users');
  assert.equal(productPath('rewards', { days: null }), '/api/admin/analytics/product/rewards');
  assert.equal(
    productPath('top-voted', { days: 7, search: 'Kiều' }),
    '/api/admin/analytics/product/top-voted?days=7&search=Ki%E1%BB%81u',
  );
  assert.equal(
    productPath('top-voted', { days: 30, search: '' }),
    '/api/admin/analytics/product/top-voted?days=30',
  );
});
