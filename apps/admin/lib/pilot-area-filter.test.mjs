import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  areaStatusTabs,
  DEFAULT_AREA_FILTER,
  filterPilotAreas,
  isAreaSearchActive,
} from './pilot-area-filter.ts';

const areas = [
  {
    id: 'a',
    name: 'Phường Đống Đa',
    isActive: true,
    createdAt: '2026-11-02',
    userCount: 5,
    postCount: 40,
  },
  {
    id: 'b',
    name: 'Khu Bách Khoa',
    isActive: false,
    createdAt: '2026-11-10',
    userCount: 30,
    postCount: 2,
  },
  {
    id: 'c',
    name: 'Ngõ Đông Tác',
    isActive: true,
    createdAt: '2026-10-01',
    userCount: 12,
    postCount: 9,
  },
];
const ids = (list) => list.map((area) => area.id);
const filter = (patch) => ({ ...DEFAULT_AREA_FILTER, ...patch });

test('areaStatusTabs đếm tất cả / đang mở / đã tắt', () => {
  assert.deepEqual(
    areaStatusTabs(areas).map((tab) => [tab.value, tab.count]),
    [
      ['all', 3],
      ['active', 2],
      ['inactive', 1],
    ],
  );
});

test('filterPilotAreas: tìm tên không dấu, kết hợp tab', () => {
  assert.deepEqual(ids(filterPilotAreas(areas, filter({ search: 'dong' }))), ['a', 'c']);
  assert.deepEqual(ids(filterPilotAreas(areas, filter({ search: 'ĐỐNG ĐA' }))), ['a']);
  assert.deepEqual(ids(filterPilotAreas(areas, filter({ status: 'inactive' }))), ['b']);
  assert.deepEqual(ids(filterPilotAreas(areas, filter({ status: 'active', search: 'bach' }))), []);
});

test('filterPilotAreas: sắp xếp, không đổi mảng gốc', () => {
  assert.deepEqual(ids(filterPilotAreas(areas, filter({}))), ['b', 'a', 'c']);
  assert.deepEqual(ids(filterPilotAreas(areas, filter({ sort: 'users' }))), ['b', 'c', 'a']);
  assert.deepEqual(ids(filterPilotAreas(areas, filter({ sort: 'posts' }))), ['a', 'c', 'b']);
  assert.deepEqual(ids(filterPilotAreas(areas, filter({ sort: 'name' }))), ['b', 'c', 'a']);
  assert.deepEqual(ids(areas), ['a', 'b', 'c']);
});

test('isAreaSearchActive chỉ tính ô tìm', () => {
  assert.equal(isAreaSearchActive(filter({ status: 'inactive', sort: 'name' })), false);
  assert.equal(isAreaSearchActive(filter({ search: ' x ' })), true);
});
