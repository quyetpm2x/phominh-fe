// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  countAdminRoles,
  EMPTY_ADMIN_FILTER,
  filterAdminAccounts,
  isAdminFilterNarrowed,
} from './admin-account-filter.ts';

const ADMINS = [
  {
    id: '1',
    name: 'Nguyễn Văn Quyết',
    email: 'owner@phominh.vn',
    isOwner: true,
    twoFactorEnabled: true,
  },
  {
    id: '2',
    name: 'Trần Thị Đào',
    email: 'dao@phominh.vn',
    isOwner: false,
    twoFactorEnabled: false,
  },
  { id: '3', name: 'Lê Minh', email: 'minh.le@gmail.com', isOwner: false, twoFactorEnabled: true },
];

const ids = (rows) => rows.map((row) => row.id);

test('không lọc gì thì giữ nguyên danh sách và thứ tự', () => {
  assert.deepEqual(ids(filterAdminAccounts(ADMINS, EMPTY_ADMIN_FILTER)), ['1', '2', '3']);
});

test('tìm theo tên không cần gõ dấu (kể cả đ)', () => {
  const rows = filterAdminAccounts(ADMINS, { ...EMPTY_ADMIN_FILTER, search: 'dao' });
  assert.deepEqual(ids(rows), ['2']);
  assert.deepEqual(ids(filterAdminAccounts(ADMINS, { ...EMPTY_ADMIN_FILTER, search: ' QUYET ' })), [
    '1',
  ]);
});

test('tìm theo email', () => {
  assert.deepEqual(ids(filterAdminAccounts(ADMINS, { ...EMPTY_ADMIN_FILTER, search: 'gmail' })), [
    '3',
  ]);
});

test('lọc vai trò và 2FA kết hợp', () => {
  assert.deepEqual(ids(filterAdminAccounts(ADMINS, { ...EMPTY_ADMIN_FILTER, role: 'owner' })), [
    '1',
  ]);
  assert.deepEqual(
    ids(filterAdminAccounts(ADMINS, { ...EMPTY_ADMIN_FILTER, role: 'admin', twoFactor: 'on' })),
    ['3'],
  );
  assert.deepEqual(ids(filterAdminAccounts(ADMINS, { ...EMPTY_ADMIN_FILTER, twoFactor: 'off' })), [
    '2',
  ]);
});

test('số trên tab vai trò đếm theo tìm + 2FA, bỏ qua tab đang chọn', () => {
  assert.deepEqual(countAdminRoles(ADMINS, { ...EMPTY_ADMIN_FILTER, role: 'owner' }), {
    all: 3,
    owner: 1,
    admin: 2,
  });
  assert.deepEqual(countAdminRoles(ADMINS, { ...EMPTY_ADMIN_FILTER, twoFactor: 'on' }), {
    all: 2,
    owner: 1,
    admin: 1,
  });
});

test('chỉ tìm / 2FA mới tính là đang thu hẹp, tab vai trò thì không', () => {
  assert.equal(isAdminFilterNarrowed(EMPTY_ADMIN_FILTER), false);
  assert.equal(isAdminFilterNarrowed({ ...EMPTY_ADMIN_FILTER, role: 'owner' }), false);
  assert.equal(isAdminFilterNarrowed({ ...EMPTY_ADMIN_FILTER, search: '  ' }), false);
  assert.equal(isAdminFilterNarrowed({ ...EMPTY_ADMIN_FILTER, twoFactor: 'off' }), true);
});
