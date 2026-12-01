// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  compareTarget,
  defaultSelection,
  draftBase,
  fromLocalInputValue,
  isDraftDirty,
  sortLegalDocs,
  suggestVersion,
  toLocalInputValue,
} from './legal-doc-format.ts';

test('danh sách: nháp → hẹn giờ → đang áp dụng → lịch sử (mới trước)', () => {
  const docs = [
    { id: 'old', status: 'superseded', updatedAt: '2026-01-01', publishedAt: '2026-01-01' },
    { id: 'cur', status: 'current', updatedAt: '2026-06-01', publishedAt: '2026-06-01' },
    { id: 'old2', status: 'superseded', updatedAt: '2026-03-01', publishedAt: '2026-03-01' },
    { id: 'sch', status: 'scheduled', updatedAt: '2026-11-01', publishedAt: null },
    { id: 'dr', status: 'draft', updatedAt: '2026-11-02', publishedAt: null },
  ];
  assert.deepEqual(
    sortLegalDocs(docs).map((d) => d.id),
    ['dr', 'sch', 'cur', 'old2', 'old'],
  );
});

test('ô datetime-local theo giờ Việt Nam, chuyển qua lại không lệch giờ (máy ở múi giờ nào cũng vậy)', () => {
  const date = new Date('2026-12-01T09:05:00+07:00');
  const value = toLocalInputValue(date);
  assert.equal(value, '2026-12-01T09:05');
  assert.equal(fromLocalInputValue(value), date.toISOString());
  assert.equal(fromLocalInputValue(''), null);
  assert.equal(fromLocalInputValue('abc'), null);
});

test('gợi ý phiên bản theo tháng, tránh trùng', () => {
  const now = new Date(2026, 10, 28);
  assert.equal(suggestVersion(now, ['2026-01']), '2026-11');
  assert.equal(suggestVersion(now, ['2026-11']), '2026-11.2');
  assert.equal(suggestVersion(now, ['2026-11', '2026-11.2']), '2026-11.3');
});

test('chọn mặc định và bản để so sánh', () => {
  const cur = { id: 'cur', status: 'current', publishedAt: '2026-06-01' };
  const old1 = { id: 'old1', status: 'superseded', publishedAt: '2026-01-01' };
  const old2 = { id: 'old2', status: 'superseded', publishedAt: '2026-03-01' };
  const draft = { id: 'dr', status: 'draft', publishedAt: null };
  const docs = [draft, cur, old1, old2];
  assert.equal(defaultSelection(docs), 'cur');
  assert.equal(defaultSelection([draft]), 'dr');
  assert.equal(defaultSelection([]), null);
  assert.equal(compareTarget(draft, docs), cur);
  assert.equal(compareTarget(null, docs), cur);
  assert.equal(compareTarget(old1, docs), cur);
  assert.equal(compareTarget(cur, docs), old2);
  assert.equal(compareTarget(cur, [cur]), null);
  assert.equal(compareTarget(draft, [draft]), null);
});

test('giá trị khởi đầu form và phát hiện thay đổi', () => {
  const now = new Date(2026, 10, 28);
  const doc = { version: '2026-01', content: 'A', changeNote: null };
  assert.deepEqual(draftBase(doc, null, [], now), {
    version: '2026-01',
    content: 'A',
    changeNote: '',
  });
  assert.deepEqual(draftBase(null, { content: 'Cũ' }, ['2026-11'], now), {
    version: '2026-11.2',
    content: 'Cũ',
    changeNote: '',
  });
  const base = { version: 'v', content: 'c', changeNote: '' };
  assert.equal(isDraftDirty(base, base), false);
  assert.equal(isDraftDirty({ ...base, content: 'c2' }, base), true);
});
