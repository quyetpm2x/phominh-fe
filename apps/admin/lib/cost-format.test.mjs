// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  currentVnMonth,
  monthLabel,
  parseCostForm,
  shareLabel,
  sortMonthsDesc,
  toFormValues,
  upsertMonth,
} from './cost-format.ts';

test('tỉ trọng: phần rất nhỏ ghi <1%, tổng 0 ghi —', () => {
  assert.equal(shareLabel(6600, 6649), '99%');
  assert.equal(shareLabel(49, 6649), '<1%');
  assert.equal(shareLabel(0, 6649), '0%');
  assert.equal(shareLabel(0, 0), '—');
});

test('tháng hiện tại theo giờ VN: 06:00 sáng 1/12 giờ VN vẫn là tháng 12', () => {
  assert.equal(currentVnMonth(new Date('2026-11-30T23:00:00Z')), '2026-12');
  assert.equal(currentVnMonth(new Date('2026-11-30T16:00:00Z')), '2026-11');
  assert.equal(monthLabel('2026-03'), 'Tháng 3/2026');
});

test('xếp tháng mới nhất trước, không đổi mảng gốc', () => {
  const rows = [{ month: '2026-09' }, { month: '2026-11' }, { month: '2026-10' }];
  assert.deepEqual(
    sortMonthsDesc(rows).map((r) => r.month),
    ['2026-11', '2026-10', '2026-09'],
  );
  assert.equal(rows[0].month, '2026-09');
});

test('form: đọc số có dấu chấm, ô trống/sai thì null; số cũ điền lại có dấu chấm', () => {
  assert.deepEqual(parseCostForm({ sms: '1.200.000', storage: '0', maps: '45000' }), {
    sms: 1200000,
    storage: 0,
    maps: 45000,
  });
  assert.equal(parseCostForm({ sms: '', storage: '0', maps: '0' }), null);
  assert.equal(parseCostForm({ sms: '-5', storage: '0', maps: '0' }), null);
  assert.deepEqual(toFormValues({ sms: 1200000, storage: 0, maps: 999 }), {
    sms: '1.200.000',
    storage: '0',
    maps: '999',
  });
  assert.deepEqual(toFormValues(), { sms: '', storage: '', maps: '' });
});

test('ghi 1 tháng giữ nguyên các tháng khác, nhập lại cùng tháng thì đè', () => {
  const rows = [{ month: '2026-10', sms: 1, storage: 2, maps: 3, total: 6 }];
  assert.deepEqual(upsertMonth(rows, '2026-11', { sms: 4, storage: 5, maps: 6 }), {
    '2026-10': { sms: 1, storage: 2, maps: 3 },
    '2026-11': { sms: 4, storage: 5, maps: 6 },
  });
  assert.deepEqual(upsertMonth(rows, '2026-10', { sms: 9, storage: 9, maps: 9 }), {
    '2026-10': { sms: 9, storage: 9, maps: 9 },
  });
});
