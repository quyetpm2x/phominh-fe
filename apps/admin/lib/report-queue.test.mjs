// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  EMPTY_REPORT_FILTER,
  appendReportPage,
  applyReportUpdate,
  isReportFilterActive,
  reportQueuePath,
  reportReasonOptions,
  reportTotalLabel,
} from './report-queue.ts';

const item = (id, postId, status = 'pending', otherPendingCount = 0) => ({
  id,
  postId,
  commentId: null,
  messageId: null,
  status,
  otherPendingCount,
});

const page = (items, extra = {}) => ({
  items,
  nextCursor: null,
  total: items.length,
  totalKind: 'exact',
  reasons: [{ reason: 'Spam', count: 2 }],
  ...extra,
});

test('reportQueuePath: tab "Tất cả" gửi status=all, bỏ tham số rỗng, cắt khoảng trắng', () => {
  assert.equal(
    reportQueuePath('/api/admin/reports/posts', 'pending', EMPTY_REPORT_FILTER),
    '/api/admin/reports/posts?status=pending',
  );
  assert.equal(
    reportQueuePath('/x', undefined, { search: '  lừa ', reason: 'Spam' }, 'abc'),
    `/x?status=all&reason=Spam&q=${encodeURIComponent('lừa')}&cursor=abc`,
  );
});

test('isReportFilterActive', () => {
  assert.equal(isReportFilterActive(EMPTY_REPORT_FILTER), false);
  assert.equal(isReportFilterActive({ search: ' ', reason: '' }), false);
  assert.equal(isReportFilterActive({ search: '', reason: 'Spam' }), true);
});

test('appendReportPage: giữ tổng + lý do trang đầu, bỏ trùng, nhận con trỏ mới', () => {
  const first = page([item('r1', 'p1'), item('r2', 'p2')], { total: 40, nextCursor: 'c1' });
  const next = page([item('r2', 'p2'), item('r3', 'p3')], { total: null, reasons: null });
  const merged = appendReportPage(first, next);
  assert.deepEqual(
    merged.items.map((row) => row.id),
    ['r1', 'r2', 'r3'],
  );
  assert.equal(merged.total, 40);
  assert.equal(merged.nextCursor, null);
  assert.deepEqual(merged.reasons, first.reasons);
});

test('applyReportUpdate: rời tab "Chờ xử lý" → bỏ khỏi danh sách, trừ tổng, thẻ cùng nội dung bớt 1', () => {
  const current = page([
    item('r1', 'p1', 'pending', 1),
    item('r2', 'p1', 'pending', 1),
    item('r3', 'p2'),
  ]);
  const next = applyReportUpdate(current, { id: 'r1', status: 'actioned' }, 'pending');
  assert.deepEqual(
    next.items.map((row) => [row.id, row.otherPendingCount]),
    [
      ['r2', 0],
      ['r3', 0],
    ],
  );
  assert.equal(next.total, 2);
});

test('applyReportUpdate: tab "Tất cả" đổi trạng thái tại chỗ; report không có trong trang thì giữ nguyên', () => {
  const current = page([item('r1', 'p1', 'actioned'), item('r2', 'p1', 'pending')], {
    totalKind: 'atLeast',
    total: 10000,
  });
  const next = applyReportUpdate(current, { id: 'r1', status: 'dismissed' }, undefined);
  assert.equal(next.items[0].status, 'dismissed');
  assert.equal(next.items[1].otherPendingCount, 0);
  assert.equal(next.total, 10000);
  assert.equal(applyReportUpdate(current, { id: 'zz', status: 'dismissed' }, 'pending'), current);
});

test('reportTotalLabel', () => {
  assert.equal(reportTotalLabel(null), '');
  assert.equal(reportTotalLabel(page([], { total: null })), '');
  assert.equal(reportTotalLabel(page([], { total: 1234 })), '1.234 báo cáo');
  assert.equal(
    reportTotalLabel(page([], { total: 10000, totalKind: 'atLeast' })),
    'hơn 10.000 báo cáo',
  );
});

test('reportReasonOptions: kèm số khi server đếm đủ, giữ lý do đang chọn đã vắng', () => {
  assert.deepEqual(
    reportReasonOptions(
      [
        { reason: 'Spam', count: 1200 },
        { reason: 'Lừa đảo', count: null },
      ],
      'Khác',
    ),
    [
      { value: '', label: 'Mọi lý do' },
      { value: 'Spam', label: 'Spam (1.200)' },
      { value: 'Lừa đảo', label: 'Lừa đảo' },
      { value: 'Khác', label: 'Khác' },
    ],
  );
  assert.deepEqual(reportReasonOptions(null, ''), [{ value: '', label: 'Mọi lý do' }]);
});

test('applyReportUpdate: "Xử lý cả nhóm" ở tab "Chờ xử lý" bỏ cả nhóm, trừ tổng theo cả phần chưa tải', () => {
  const current = page(
    [
      item('r1', 'p1', 'pending', 2),
      item('r2', 'p1', 'pending', 2),
      item('r3', 'p2', 'pending', 0),
    ],
    { total: 50 },
  );
  const next = applyReportUpdate(
    current,
    { id: 'r1', status: 'actioned', groupedCount: 2 },
    'pending',
  );
  assert.deepEqual(
    next.items.map((row) => row.id),
    ['r3'],
  );
  assert.equal(next.total, 47);
});

test('applyReportUpdate: hoàn tác cả nhóm ở tab "Tất cả" đổi tại chỗ cả thẻ "Đã xử lý" cùng nội dung', () => {
  const current = page([
    item('r1', 'p1', 'actioned', 1),
    item('r2', 'p1', 'actioned', 1),
    item('r3', 'p1', 'pending', 1),
    item('r4', 'p2', 'actioned', 0),
  ]);
  const next = applyReportUpdate(
    current,
    { id: 'r1', status: 'dismissed', groupedCount: 3 },
    undefined,
  );
  assert.deepEqual(
    next.items.map((row) => [row.id, row.status, row.otherPendingCount]),
    [
      ['r1', 'dismissed', 0],
      ['r2', 'dismissed', 0],
      ['r3', 'dismissed', 0],
      ['r4', 'actioned', 0],
    ],
  );
  assert.equal(next.total, 4);
});
