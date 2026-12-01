import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  DEFAULT_COLLABORATOR_FILTER,
  filterCollaborators,
  goalStatus,
  goalTabs,
  isCollaboratorFilterNarrowed,
} from './collaborator-filter.ts';

const kpi = { postsCount: 0, votesCount: 0, commentsCount: 0 };
const noTarget = { postsTarget: 0, votesTarget: 0, commentsTarget: 0 };
const items = [
  {
    ...kpi,
    ...noTarget,
    id: '1',
    name: 'Trần Thị Hồng',
    phoneNumber: '+84912345678',
    adminAccount: null,
  },
  {
    ...noTarget,
    id: '2',
    name: 'Lê Văn Đức',
    phoneNumber: '+84987000111',
    postsCount: 10,
    postsTarget: 10,
    votesCount: 5,
    commentsCount: 0,
    adminAccount: { email: 'duc@x.vn', permissionCount: 2 },
  },
  {
    ...kpi,
    id: '3',
    name: 'Phạm Minh',
    phoneNumber: '0333222111',
    postsTarget: 4,
    votesTarget: 0,
    commentsTarget: 3,
    commentsCount: 5,
    adminAccount: { email: 'minh@x.vn', permissionCount: 1 },
  },
];
const ids = (list) => list.map((item) => item.id);
const filter = (patch) => ({ ...DEFAULT_COLLABORATOR_FILTER, ...patch });

test('goalStatus chỉ xét mục tiêu đã đặt', () => {
  assert.deepEqual(items.map(goalStatus), ['none', 'met', 'behind']);
});

test('goalTabs đếm từng nhóm', () => {
  assert.deepEqual(
    goalTabs(items).map((tab) => [tab.value, tab.count]),
    [
      ['all', 3],
      ['behind', 1],
      ['met', 1],
      ['none', 1],
    ],
  );
});

test('filterCollaborators: tìm tên không dấu hoặc SĐT dạng 0… / +84…', () => {
  assert.deepEqual(ids(filterCollaborators(items, filter({ search: 'hong' }))), ['1']);
  assert.deepEqual(ids(filterCollaborators(items, filter({ search: 'LÊ VĂN' }))), ['2']);
  assert.deepEqual(ids(filterCollaborators(items, filter({ search: '0912 345' }))), ['1']);
  assert.deepEqual(ids(filterCollaborators(items, filter({ search: '+84333' }))), ['3']);
  assert.deepEqual(ids(filterCollaborators(items, filter({ search: '000111' }))), ['2']);
  assert.deepEqual(ids(filterCollaborators(items, filter({ search: 'x9' }))), []);
});

test('filterCollaborators: kết hợp tab tiến độ và tài khoản admin', () => {
  assert.deepEqual(ids(filterCollaborators(items, filter({ login: 'has' }))), ['2', '3']);
  assert.deepEqual(ids(filterCollaborators(items, filter({ login: 'none' }))), ['1']);
  assert.deepEqual(ids(filterCollaborators(items, filter({ goal: 'behind', login: 'has' }))), [
    '3',
  ]);
  assert.deepEqual(ids(filterCollaborators(items, filter({ goal: 'met', login: 'none' }))), []);
});

test('isCollaboratorFilterNarrowed bỏ qua tab tiến độ', () => {
  assert.equal(isCollaboratorFilterNarrowed(filter({ goal: 'met' })), false);
  assert.equal(isCollaboratorFilterNarrowed(filter({ search: 'a' })), true);
  assert.equal(isCollaboratorFilterNarrowed(filter({ login: 'has' })), true);
});
