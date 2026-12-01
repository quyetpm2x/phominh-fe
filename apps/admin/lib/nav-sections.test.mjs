// Chạy: pnpm test (node --test).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SECTION_GROUPS, sectionOf, showsSectionTabs, visibleSections } from './nav-sections.ts';
import { NAV } from './nav.ts';

const access = (keys, isOwner = false) => ({
  can: (key) => isOwner || keys.includes(key),
  isOwner,
});
const owner = access([], true);

test('mọi màn trong menu đều thuộc đúng 1 nhóm (không sót, không trùng)', () => {
  const grouped = SECTION_GROUPS.flatMap((g) =>
    g.sections.flatMap((s) => s.tabs.flatMap((t) => t.screens)),
  );
  const all = NAV.flatMap((g) => g.items.map((i) => i.id));
  assert.equal(new Set(grouped).size, grouped.length);
  assert.deepEqual([...grouped].sort(), [...all].sort());
});

test('sidebar Owner gọn còn 10 mục', () => {
  assert.equal(visibleSections(owner).flatMap((g) => g.sections).length, 10);
});

test('chỉ có quyền xem thống kê: tab Báo cáo bỏ G8 (Owner), nhóm chỉ hiện tab được xem', () => {
  const groups = visibleSections(access(['view_analytics']));
  const stats = groups.flatMap((g) => g.sections).find((s) => s.id === 'analytics');
  assert.equal(stats.tabs.length, 4);
  assert.ok(!stats.screens.includes('G8'));
  assert.equal(
    groups.flatMap((g) => g.sections).some((s) => s.id === 'payments'),
    false,
  );
});

test('nhóm mở tab đầu được xem; thiếu quyền tab đầu thì nhảy tab sau', () => {
  const groups = visibleSections(access(['view_fraud_signals']));
  const users = groups.flatMap((g) => g.sections).find((s) => s.id === 'users');
  assert.deepEqual(
    users.tabs.map((t) => t.label),
    ['Tín hiệu gian lận'],
  );
  assert.equal(users.href, '/users/c4');
});

test('tìm nhóm của màn đang mở', () => {
  const groups = visibleSections(owner);
  assert.equal(sectionOf(groups, 'G3')?.id, 'analytics');
  assert.equal(sectionOf(groups, 'J1')?.id, 'content');
  assert.equal(sectionOf(groups, 'E4')?.id, 'collaborators');
  assert.equal(sectionOf(groups, undefined), undefined);
});

test('hàng tab đầu trang: Tổng quan tắt tab dù có 2 màn; nhóm nhiều tab vẫn hiện; nhóm 1 tab thì không', () => {
  const groups = visibleSections(owner);
  const home = sectionOf(groups, 'A8');
  assert.equal(home?.tabs.length, 2);
  assert.equal(showsSectionTabs(home), false);
  assert.equal(showsSectionTabs(sectionOf(groups, 'C1')), true);
  assert.equal(showsSectionTabs(sectionOf(groups, 'E4')), false);
  assert.equal(showsSectionTabs(undefined), false);
});
