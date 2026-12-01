// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  appendReplies,
  appendRoots,
  hasComment,
  replaceThread,
  rootOf,
  threadTree,
} from './post-comments.ts';

const c = (id, parentCommentId = null) => ({ id, parentCommentId, isHidden: false });
const root = (id, replies = [], extra = {}) => ({
  ...c(id),
  replyCount: replies.length,
  replies,
  repliesNextCursor: null,
  ...extra,
});

test('appendRoots: nối trang kế, bỏ luồng trùng, nhận con trỏ mới', () => {
  const list = { roots: [root('a'), root('b')], nextCursor: 'x' };
  const next = appendRoots(list, { items: [root('b'), root('c')], nextCursor: null });
  assert.deepEqual(
    next.roots.map((r) => r.id),
    ['a', 'b', 'c'],
  );
  assert.equal(next.nextCursor, null);
});

test('appendReplies: chỉ luồng đúng gốc, bỏ trả lời trùng', () => {
  const list = {
    roots: [root('a', [c('a1', 'a')], { repliesNextCursor: 'k' }), root('b')],
    nextCursor: null,
  };
  const next = appendReplies(list, 'a', { items: [c('a1', 'a'), c('a2', 'a')], nextCursor: null });
  assert.deepEqual(
    next.roots[0].replies.map((r) => r.id),
    ['a1', 'a2'],
  );
  assert.equal(next.roots[0].repliesNextCursor, null);
  assert.equal(next.roots[1], list.roots[1]);
});

test('replaceThread: thay đúng chỗ; luồng chưa có thì chèn lên đầu', () => {
  const list = { roots: [root('a'), root('b')], nextCursor: null };
  const hidden = { ...root('b'), isHidden: true };
  assert.equal(replaceThread(list, hidden).roots[1].isHidden, true);
  assert.deepEqual(
    replaceThread(list, root('z')).roots.map((r) => r.id),
    ['z', 'a', 'b'],
  );
});

test('hasComment / rootOf tìm cả trong trả lời', () => {
  const list = { roots: [root('a', [c('a1', 'a'), c('a2', 'a1')])], nextCursor: null };
  assert.equal(hasComment(list, 'a2'), true);
  assert.equal(hasComment(list, 'x'), false);
  assert.equal(rootOf(list, 'a2'), 'a');
  assert.equal(rootOf(list, 'a'), 'a');
  assert.equal(rootOf(list, 'x'), null);
});

test('threadTree: dựng 3 cấp, trả lời mồ côi gắn dưới gốc', () => {
  const tree = threadTree(root('a', [c('a1', 'a'), c('a1x', 'a1'), c('orphan', 'gone')]));
  assert.deepEqual(
    tree.replies.map((r) => r.id),
    ['a1', 'orphan'],
  );
  assert.deepEqual(
    tree.replies[0].replies.map((r) => r.id),
    ['a1x'],
  );
  assert.equal('replyCount' in tree, true);
});
