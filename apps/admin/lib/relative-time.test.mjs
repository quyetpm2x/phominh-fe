/* eslint-env node, es2022 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { relativeTime } from './relative-time.ts';

const now = new Date('2026-11-27T10:00:00.000Z');
const ago = (ms) => new Date(now.getTime() - ms).toISOString();

test('dưới 1 phút là "Vừa xong", rồi tính theo phút / giờ / ngày', () => {
  assert.equal(relativeTime(ago(20_000), now), 'Vừa xong');
  assert.equal(relativeTime(ago(5 * 60_000), now), '5 phút trước');
  assert.equal(relativeTime(ago(3 * 3_600_000), now), '3 giờ trước');
  assert.equal(relativeTime(ago(26 * 3_600_000), now), '1 ngày trước');
  assert.equal(relativeTime(ago(29 * 86_400_000), now), '29 ngày trước');
});

test('từ 30 ngày trở lên hiện ngày tháng; giờ trong tương lai (lệch đồng hồ) coi như vừa xong', () => {
  assert.equal(
    // 03:00Z là 10:00 sáng 1/9 giờ VN: ngày hiển thị theo giờ VN dù máy ở múi giờ nào.
    relativeTime('2026-09-01T03:00:00.000Z', now),
    '1/9/2026',
  );
  assert.equal(relativeTime(ago(-5_000), now), 'Vừa xong');
});

test('ngày sai định dạng → chuỗi rỗng', () => {
  assert.equal(relativeTime('khong-phai-ngay', now), '');
});
