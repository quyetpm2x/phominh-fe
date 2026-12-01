import assert from 'node:assert/strict';
import { test } from 'node:test';

import { permissionLabelsByGroup } from './permission-labels.ts';

const catalog = [
  { permissionKey: 'view_posts', label: 'Xem bài', groupName: 'Nội dung' },
  { permissionKey: 'seed_content', label: 'Đăng bài khởi động', groupName: 'Vận hành' },
  { permissionKey: 'manage_collaborators', label: 'Quản lý CTV', groupName: 'Vận hành' },
];

test('gom nhãn theo nhóm, giữ thứ tự danh mục', () => {
  assert.deepEqual(
    permissionLabelsByGroup(['manage_collaborators', 'view_posts', 'seed_content'], catalog),
    [
      { group: 'Nội dung', labels: ['Xem bài'] },
      { group: 'Vận hành', labels: ['Đăng bài khởi động', 'Quản lý CTV'] },
    ],
  );
});

test('khoá lạ vẫn hiện ở nhóm Khác; không có quyền thì rỗng', () => {
  assert.deepEqual(permissionLabelsByGroup(['legacy_key'], catalog), [
    { group: 'Khác', labels: ['legacy_key'] },
  ]);
  assert.deepEqual(permissionLabelsByGroup([], catalog), []);
});
