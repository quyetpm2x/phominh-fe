// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  applyProcessedPayout,
  fetchedAtLabel,
  isStalePayoutList,
  payoutsPath,
  userPayoutsPath,
  withoutId,
} from './payout-list.ts';

const item = (id, status = 'pending') => ({ id, status, providerTransactionId: null, amount: 1 });

test('payoutsPath: trạng thái + trang (trang 1 không ghi)', () => {
  assert.equal(payoutsPath({ status: 'pending' }), '/api/admin/payouts?status=pending');
  assert.equal(payoutsPath({}), '/api/admin/payouts');
  assert.equal(payoutsPath({ status: 'success' }, 3), '/api/admin/payouts?status=success&page=3');
  assert.equal(payoutsPath({}, 2), '/api/admin/payouts?page=2');
});

test('payoutsPath: nguồn + ô tìm (cắt khoảng trắng, rỗng thì bỏ)', () => {
  assert.equal(
    payoutsPath({ source: 'referral', search: ' 0399 ' }),
    '/api/admin/payouts?source=referral&search=0399',
  );
  assert.equal(payoutsPath({ search: '   ' }), '/api/admin/payouts');
});

test('isStalePayoutList: mọi bộ lọc / trang / lịch sử từng người, trừ danh sách đang xem', () => {
  const current = payoutsPath({ status: 'pending' }, 2);
  assert.equal(isStalePayoutList(current, current), false);
  assert.equal(isStalePayoutList(payoutsPath({ status: 'pending' }), current), true);
  assert.equal(isStalePayoutList(payoutsPath({}), current), true);
  assert.equal(isStalePayoutList(userPayoutsPath('u1'), current), true);
  assert.equal(isStalePayoutList('/api/admin/payouts/abc', current), false);
  assert.equal(isStalePayoutList('/api/admin/bank-accounts?status=pending', current), false);
});

test('applyProcessedPayout bỏ dòng khi không còn khớp bộ lọc', () => {
  const list = [item('a'), item('b')];
  const next = applyProcessedPayout(list, 'pending', {
    id: 'a',
    status: 'processing',
    providerTransactionId: 'GD1',
  });
  assert.deepEqual(
    next.map((p) => p.id),
    ['b'],
  );
  assert.equal(list.length, 2, 'không sửa mảng gốc');
});

test('applyProcessedPayout cập nhật tại chỗ khi xem "Tất cả" hoặc vẫn khớp bộ lọc', () => {
  const next = applyProcessedPayout([item('a'), item('b')], undefined, {
    id: 'a',
    status: 'success',
    providerTransactionId: 'GD1',
  });
  assert.deepEqual(next[0], {
    id: 'a',
    status: 'success',
    providerTransactionId: 'GD1',
    amount: 1,
  });
  const same = applyProcessedPayout([item('a', 'success')], 'success', {
    id: 'a',
    status: 'success',
  });
  assert.equal(same[0].providerTransactionId, null);
});

test('withoutId', () => {
  assert.deepEqual(
    withoutId([item('a'), item('b')], 'a').map((p) => p.id),
    ['b'],
  );
});

test('fetchedAtLabel theo giờ Việt Nam, khác ngày thì kèm ngày', () => {
  const now = new Date('2026-11-29T07:00:00.000Z'); // 14:00 VN
  assert.equal(fetchedAtLabel(Date.parse('2026-11-29T06:05:00.000Z'), now), 'Cập nhật lúc 13:05');
  assert.match(fetchedAtLabel(Date.parse('2026-11-28T06:05:00.000Z'), now), /13:05 28\/11\/2026$/);
});

test('summarizePayouts gom đã nhận / đang mở / thất bại và lần nhận đầu tiên', async () => {
  const { summarizePayouts } = await import('./payout-list.ts');
  const summary = summarizePayouts([
    { status: 'success', amount: 100, createdAt: '2026-11-20T00:00:00Z' },
    { status: 'success', amount: 50, createdAt: '2026-11-10T00:00:00Z' },
    { status: 'pending', amount: 30, createdAt: '2026-11-28T00:00:00Z' },
    { status: 'processing', amount: 20, createdAt: '2026-11-27T00:00:00Z' },
    { status: 'failed', amount: 5, createdAt: '2026-11-01T00:00:00Z' },
  ]);
  assert.deepEqual(summary, {
    paid: { count: 2, amount: 150 },
    open: { count: 2, amount: 50 },
    failed: { count: 1, amount: 5 },
    firstSuccessAt: '2026-11-10T00:00:00Z',
  });
  assert.equal(summarizePayouts([]).firstSuccessAt, null);
});
