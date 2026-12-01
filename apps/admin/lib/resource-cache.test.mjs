import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  cacheClear,
  cacheDeleteWhere,
  cacheGet,
  cacheSet,
  cacheSize,
  inflightSize,
  sharedRequest,
} from './resource-cache.ts';

test('lưu / đọc / xoá sạch', () => {
  cacheClear();
  assert.equal(cacheGet('/a'), undefined);
  cacheSet('/a', { n: 1 });
  assert.deepEqual(cacheGet('/a'), { n: 1 });
  cacheClear();
  assert.equal(cacheSize(), 0);
});

test('giữ tối đa 100 mục, bỏ mục lâu không dùng nhất', () => {
  cacheClear();
  for (let i = 0; i < 100; i += 1) cacheSet(`/k${i}`, i);
  cacheGet('/k0'); // vừa dùng nên không bị bỏ
  cacheSet('/k100', 100);
  assert.equal(cacheSize(), 100);
  assert.equal(cacheGet('/k0'), 0);
  assert.equal(cacheGet('/k1'), undefined);
});

test('request trùng đường dẫn đang chạy: dùng chung 1 lần gọi; xong thì lần sau gọi mới', async () => {
  let calls = 0;
  const start = () => {
    calls += 1;
    return new Promise((resolve) => setTimeout(() => resolve({ n: calls }), 5));
  };
  const [a, b] = await Promise.all([sharedRequest('/q', start), sharedRequest('/q', start)]);
  assert.equal(calls, 1);
  assert.deepEqual(a, b);
  assert.equal(inflightSize(), 0);
  await sharedRequest('/q', start);
  assert.equal(calls, 2);
});

test('request lỗi cũng được gỡ khỏi danh sách đang chạy', async () => {
  await assert.rejects(sharedRequest('/bad', () => Promise.reject(new Error('x'))));
  assert.equal(inflightSize(), 0);
});

test('cacheDeleteWhere chỉ bỏ các mục khớp điều kiện', () => {
  cacheClear();
  cacheSet('/posts?page=1', 1);
  cacheSet('/posts?page=2', 2);
  cacheSet('/users', 3);
  cacheDeleteWhere((key) => key.startsWith('/posts'));
  assert.equal(cacheGet('/posts?page=1'), undefined);
  assert.equal(cacheGet('/posts?page=2'), undefined);
  assert.equal(cacheGet('/users'), 3);
});
