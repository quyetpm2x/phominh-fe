// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { contactChannel, toContactLead } from './contact-leads.ts';

test('toContactLead lấy chuỗi từ payload, thiếu / sai kiểu thì để trống', () => {
  const row = {
    id: 'a',
    payload: { name: '  Lan ', contact: 42, fake: true },
    createdAt: 'x',
    handledAt: null,
  };
  assert.deepEqual(toContactLead(row), {
    id: 'a',
    name: 'Lan',
    contact: '',
    message: '',
    createdAt: 'x',
    handledAt: null,
  });
  assert.equal(toContactLead({ ...row, payload: null }).name, '');
});

test('contactChannel nhận email, SĐT (có khoảng trắng / +84), link, còn lại là chữ', () => {
  assert.deepEqual(contactChannel('hung@gmail.com'), {
    channel: 'email',
    href: 'mailto:hung@gmail.com',
  });
  assert.deepEqual(contactChannel('0912 345 678'), { channel: 'phone', href: 'tel:0912345678' });
  assert.deepEqual(contactChannel('+84 987-654-321'), {
    channel: 'phone',
    href: 'tel:+84987654321',
  });
  assert.deepEqual(contactChannel('facebook.com/quocbao'), {
    channel: 'link',
    href: 'https://facebook.com/quocbao',
  });
  assert.deepEqual(contactChannel('https://zalo.me/0901'), {
    channel: 'link',
    href: 'https://zalo.me/0901',
  });
  assert.deepEqual(contactChannel('zalo 0901 234 567'), { channel: 'text', href: null });
  assert.deepEqual(contactChannel(''), { channel: 'text', href: null });
});
