// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { collapseRepeats, dataTypeMeta, isSystemReason } from './access-log-format.ts';

const log = (over = {}) => ({
  id: Math.random().toString(36),
  adminName: 'quyetnv.owner',
  adminEmail: 'owner@example.com',
  dataType: 'anonymous_post',
  targetId: '161ef495-fca9-450c-ad3e-f8dc81f34130',
  reason: 'Kiểm tra báo cáo quấy rối',
  createdAt: '2026-11-27T09:25:57Z',
  ...over,
});

test('dataType → câu hành động + mức nhạy cảm; loại lạ giữ mã gốc', () => {
  assert.equal(dataTypeMeta('private_message').tone, 'bad');
  assert.equal(dataTypeMeta('user_detail').action, 'Mở hồ sơ người dùng');
  assert.equal(dataTypeMeta('weird_type').label, 'weird_type');
});

test('lý do hệ thống tự ghi / rỗng được nhận ra', () => {
  assert.equal(isSystemReason('Mở hồ sơ người dùng từ web admin'), true);
  assert.equal(isSystemReason(null), true);
  assert.equal(isSystemReason('Xác minh khiếu nại'), false);
});

test('gộp các lần xem liên tiếp giống nhau, giữ đủ mốc giờ', () => {
  const rows = [
    log({ createdAt: '2026-11-27T09:25:57Z' }),
    log({ createdAt: '2026-11-27T09:23:12Z' }),
    log({ dataType: 'user_detail', targetId: 'u1' }),
    log({ createdAt: '2026-11-27T09:03:08Z' }),
  ];
  const out = collapseRepeats(rows);
  assert.equal(out.length, 3);
  assert.deepEqual(out[0].times, ['2026-11-27T09:25:57Z', '2026-11-27T09:23:12Z']);
  assert.equal(out[2].times.length, 1);
});

test('không gộp qua ranh giới ngày giờ Việt Nam', () => {
  // 17:30Z ngày 27 = 00:30 ngày 28 giờ VN; 16:30Z = 23:30 ngày 27.
  const out = collapseRepeats([
    log({ createdAt: '2026-11-27T17:30:00Z' }),
    log({ createdAt: '2026-11-27T16:30:00Z' }),
  ]);
  assert.equal(out.length, 2);
});
