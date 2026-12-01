// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  countdownLabel,
  dataDeletionsPath,
  daysAgoLabel,
  EMPTY_DELETION_FILTERS,
  urgencyOf,
} from './data-deletion-format.ts';

// deletionAt + daysRemaining do backend tính (account-deletion.util); ở đây chỉ kiểm tra cách hiển thị/lọc.
const item = (over = {}) => ({
  id: Math.random().toString(36),
  userId: 'u',
  name: 'Nguyễn Thị Lan',
  phoneNumber: '+84399990001',
  requestedAt: '2026-11-01T00:00:00Z',
  deletionAt: '2026-12-01T20:00:00Z',
  daysRemaining: 10,
  ...over,
});

const NOW = new Date('2026-11-29T09:00:00Z'); // 16:00 VN 29/11
const OVERDUE = { deletionAt: '2026-11-28T20:00:00Z', daysRemaining: 0 }; // lẽ ra xoá 03:00 sáng nay
const SOON = { deletionAt: '2026-11-29T20:00:00Z', daysRemaining: 1 }; // xoá 03:00 sáng mai

test('mức gấp: quá giờ xoá → quá hạn, ≤ 3 ngày → sắp xoá, còn lại đang chờ', () => {
  assert.equal(urgencyOf(item(OVERDUE), NOW), 'overdue');
  assert.equal(urgencyOf(item(SOON), NOW), 'soon');
  assert.equal(urgencyOf(item({ daysRemaining: 3 }), NOW), 'soon');
  assert.equal(urgencyOf(item({ daysRemaining: 4 }), NOW), 'grace');
});

test('chữ trên pill khớp số ngày backend trả', () => {
  assert.equal(countdownLabel(item(OVERDUE), NOW), 'Quá hạn');
  assert.equal(countdownLabel(item(SOON), NOW), 'Còn 1 ngày');
  const night = new Date('2026-11-29T18:00:00Z'); // 01:00 VN 30/11, trước lượt 03:00
  assert.equal(countdownLabel(item({ ...SOON, daysRemaining: 0 }), night), 'Xoá hôm nay');
});

test('đường dẫn API: bỏ tham số rỗng, trang 1 không ghi', () => {
  assert.equal(dataDeletionsPath(EMPTY_DELETION_FILTERS, 1), '/api/admin/data-deletion-requests');
  assert.equal(
    dataDeletionsPath({ urgency: 'soon', search: '  Hùng ' }, 3),
    '/api/admin/data-deletion-requests?urgency=soon&search=H%C3%B9ng&page=3',
  );
  assert.equal(
    dataDeletionsPath({ urgency: 'all', search: '0912 345' }, 1),
    '/api/admin/data-deletion-requests?search=0912+345',
  );
});

test('số ngày đã yêu cầu đếm theo ngày lịch VN, kể cả quá 30 ngày', () => {
  const now = new Date('2026-11-29T10:00:00Z'); // 17:00 VN 29/11
  assert.equal(daysAgoLabel('2026-11-29T08:00:00Z', now), 'Hôm nay');
  // 23:00 VN hôm qua, chưa tới 24h nhưng đã là ngày hôm qua.
  assert.equal(daysAgoLabel('2026-11-28T16:00:00Z', now), 'Hôm qua');
  assert.equal(daysAgoLabel('2026-10-29T08:00:00Z', now), '31 ngày trước');
});
