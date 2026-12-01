// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  edgeIndex,
  foldText,
  isTypeaheadKey,
  navigateKey,
  stepIndex,
  typeaheadIndex,
} from './select-nav.ts';

const opts = [
  { label: 'Toàn hệ thống' },
  { label: 'Bách Khoa', disabled: true },
  { label: 'Đồng Tâm' },
  { label: 'Minh Khai' },
];

test('mũi tên bỏ qua lựa chọn bị khoá và dừng ở hai đầu', () => {
  assert.equal(stepIndex(opts, 0, 1), 2);
  assert.equal(stepIndex(opts, 2, -1), 0);
  assert.equal(stepIndex(opts, 3, 1), 3);
  assert.equal(stepIndex(opts, 0, -1), 0);
});

test('Home/End lấy lựa chọn bật ở đầu/cuối', () => {
  assert.equal(edgeIndex(opts, 'first'), 0);
  assert.equal(edgeIndex(opts, 'last'), 3);
  assert.equal(edgeIndex([{ label: 'a', disabled: true }], 'first'), -1);
});

test('gõ chữ nhảy tới lựa chọn khớp, bỏ dấu tiếng Việt, vòng lại đầu', () => {
  assert.equal(foldText('Đồng Tâm'), 'dong tam');
  assert.equal(typeaheadIndex(opts, 'd', 0), 2);
  assert.equal(typeaheadIndex(opts, 'min', 0), 3);
  assert.equal(typeaheadIndex(opts, 't', 3), 0);
  assert.equal(typeaheadIndex(opts, 'b', 0), -1);
  assert.equal(typeaheadIndex(opts, '', 0), -1);
});

test('phím điều hướng khi danh sách mở; phím khác trả null', () => {
  assert.equal(navigateKey(opts, 0, 'ArrowDown'), 2);
  assert.equal(navigateKey(opts, 2, 'ArrowUp'), 0);
  assert.equal(navigateKey(opts, 2, 'Home'), 0);
  assert.equal(navigateKey(opts, 0, 'End'), 3);
  assert.equal(navigateKey(opts, 0, 'Enter'), null);
  const key = (k, mods = {}) => ({
    key: k,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    ...mods,
  });
  assert.equal(isTypeaheadKey(key('m')), true);
  assert.equal(isTypeaheadKey(key(' ')), false);
  assert.equal(isTypeaheadKey(key('ArrowDown')), false);
  assert.equal(isTypeaheadKey(key('c', { metaKey: true })), false);
});
