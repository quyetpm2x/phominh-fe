/* eslint-env node, es2022 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { requestActivity, trackRequest } from './request-activity.ts';

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

test('song song nhiều API: chỉ về idle sau khi mọi request hoàn tất', async () => {
  const a = deferred();
  const b = deferred();
  let notifications = 0;
  const unsubscribe = requestActivity.subscribe(() => {
    notifications++;
  });
  const first = trackRequest('reads', () => a.promise);
  const second = trackRequest('writes', () => b.promise);
  assert.deepEqual(requestActivity.getSnapshot(), { reads: 1, writes: 1 });
  a.resolve('ok');
  await first;
  assert.deepEqual(requestActivity.getSnapshot(), { reads: 0, writes: 1 });
  b.resolve('ok');
  await second;
  assert.deepEqual(requestActivity.getSnapshot(), { reads: 0, writes: 0 });
  assert.equal(notifications, 4);
  unsubscribe();
});
test('lỗi hoặc huỷ request luôn giải phóng loading; có thể thử lại', async () => {
  await assert.rejects(
    trackRequest('reads', async () => {
      throw new DOMException('Cancelled', 'AbortError');
    }),
  );
  await assert.rejects(
    trackRequest(
      'writes',
      async () => {
        throw new Error('Server error');
      },
      'retry',
    ),
  );
  assert.deepEqual(requestActivity.getSnapshot(), { reads: 0, writes: 0 });
  assert.equal(await trackRequest('writes', async () => 'retried', 'retry'), 'retried');
});
test('double click cùng mutation chỉ chạy một lần, lần sau hoàn tất vẫn gửi mới được', async () => {
  const done = deferred();
  let calls = 0;
  const work = () => {
    calls++;
    return done.promise;
  };
  const a = trackRequest('writes', work, 'same-operation');
  const b = trackRequest('writes', work, 'same-operation');
  assert.equal(a, b);
  await Promise.resolve();
  assert.equal(calls, 1);
  assert.equal(requestActivity.getSnapshot().writes, 1);
  done.resolve('saved');
  await Promise.all([a, b]);
  assert.equal(await trackRequest('writes', async () => 'new', 'same-operation'), 'new');
});
test('mutation khác nhau không bị gộp và snapshot ổn định khi không có cập nhật', async () => {
  assert.equal(requestActivity.getSnapshot(), requestActivity.getSnapshot());
  assert.deepEqual(
    await Promise.all([
      trackRequest('writes', async () => 'one', 'one'),
      trackRequest('writes', async () => 'two', 'two'),
    ]),
    ['one', 'two'],
  );
  assert.deepEqual(requestActivity.getSnapshot(), { reads: 0, writes: 0 });
});
