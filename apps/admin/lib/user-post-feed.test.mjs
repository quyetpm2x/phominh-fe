/* eslint-env node, es2022 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { UserPostFeed } from './user-post-feed.ts';
import { userPostWindow, USER_POST_ROW_HEIGHT } from './user-post-window.ts';

const message = (error) => error.message;
function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
const result = (ids, cursor, hasMore = true) => ({
  items: ids.map((id) => ({ id })),
  total: 1000,
  hasMore,
  nextCursor: cursor,
});

test('observer gọi nhiều lần chỉ tạo một request; nối bài và bỏ id trùng', async () => {
  const first = deferred();
  let calls = 0;
  const feed = new UserPostFeed(async (cursor) => {
    calls++;
    return cursor ? result(['b', 'c'], null, false) : first.promise;
  }, message);
  const pending = feed.loadMore();
  await feed.loadMore();
  await feed.loadMore();
  assert.equal(calls, 1);
  assert.equal(feed.getSnapshot().loading, true);
  first.resolve(result(['a', 'b'], 'next'));
  await pending;
  await feed.loadMore();
  assert.deepEqual(
    feed.getSnapshot().items.map((item) => item.id),
    ['a', 'b', 'c'],
  );
  assert.equal(feed.getSnapshot().hasMore, false);
  await feed.loadMore();
  assert.equal(calls, 2);
});
test('API lỗi giữ bài/cursor; không tự spam retry, nút thử lại tải đúng trang', async () => {
  let failed = true;
  const cursors = [];
  const feed = new UserPostFeed(async (cursor) => {
    cursors.push(cursor);
    if (cursor && failed) throw new Error('Mất kết nối');
    return cursor ? result(['b'], null, false) : result(['a'], 'page-two');
  }, message);
  await feed.loadMore();
  await feed.loadMore();
  assert.deepEqual(feed.getSnapshot().items, [{ id: 'a' }]);
  assert.equal(feed.getSnapshot().nextCursor, 'page-two');
  assert.equal(feed.getSnapshot().loading, false);
  await feed.loadMore();
  assert.equal(cursors.length, 2);
  failed = false;
  await feed.retry();
  assert.deepEqual(cursors, [null, 'page-two', 'page-two']);
  assert.deepEqual(feed.getSnapshot().items, [{ id: 'a' }, { id: 'b' }]);
});
test('đóng modal huỷ request; kết quả về muộn không ghi đè lần mở lại', async () => {
  const first = deferred();
  let calls = 0;
  let signal;
  const feed = new UserPostFeed(async (_cursor, currentSignal) => {
    signal = currentSignal;
    return ++calls === 1 ? first.promise : result(['new'], null, false);
  }, message);
  const old = feed.loadMore();
  feed.cancel();
  assert.equal(signal.aborted, true);
  await feed.loadMore();
  first.resolve(result(['old'], null, false));
  await old;
  assert.deepEqual(feed.getSnapshot().items, [{ id: 'new' }]);
});
test('cursor không tiến lên: dừng tự tải thay vì vòng lặp vô hạn', async () => {
  const feed = new UserPostFeed(async (cursor) => result(['a'], cursor), message);
  await feed.loadMore();
  assert.ok(feed.getSnapshot().error);
  assert.equal(feed.getSnapshot().loading, false);
});
test('1000 bài đi qua 50 lần tải; cửa sổ DOM chỉ giữ hàng gần viewport', async () => {
  let calls = 0;
  const feed = new UserPostFeed(async (cursor) => {
    const start = cursor ? Number(cursor) : 0;
    const next = start + 20;
    calls++;
    return result(
      Array.from({ length: 20 }, (_, index) => String(start + index)),
      next < 1000 ? String(next) : null,
      next < 1000,
    );
  }, message);
  while (feed.getSnapshot().hasMore) await feed.loadMore();
  assert.equal(feed.getSnapshot().items.length, 1000);
  assert.equal(calls, 50);
  // Danh sách 1 cột: 1000 bài = 1000 dòng, DOM chỉ giữ ~16 dòng quanh viewport.
  const window = userPostWindow({ count: 1000, columns: 1, offset: 25_000, viewport: 800 });
  assert.equal(window.height, 1000 * USER_POST_ROW_HEIGHT);
  assert.ok(window.end - window.start < 20);
  assert.ok(window.start > 0);
  const mobile = userPostWindow({ count: 1000, columns: 1, offset: 0, viewport: 600 });
  assert.ok(mobile.end <= 10);
});
test('danh sách rỗng kết thúc bình thường, không có yêu cầu thừa', async () => {
  const feed = new UserPostFeed(async () => result([], null, false), message);
  await feed.loadMore();
  assert.equal(feed.getSnapshot().loaded, true);
  assert.equal(feed.getSnapshot().hasMore, false);
  assert.deepEqual(feed.getSnapshot().items, []);
});
