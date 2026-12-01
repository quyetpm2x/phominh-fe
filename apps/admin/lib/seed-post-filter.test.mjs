import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  DEFAULT_SEED_FILTER,
  appendSeedPage,
  effectiveSeedFilter,
  isSeedFilterNarrowed,
  seedFilterOptions,
  seedListPath,
  seedStatusTabs,
  seedTotalLabel,
  UNKNOWN_AUTHOR,
} from './seed-post-filter.ts';
import { UNNAMED_PLACE } from './seed-post-list.ts';

const filter = (patch) => ({ ...DEFAULT_SEED_FILTER, ...patch });
const facets = {
  total: 3,
  totalKind: 'exact',
  status: [
    { value: 'active', count: 2 },
    { value: 'removed', count: 1 },
  ],
  topic: [{ value: 'mat-dien', count: 3 }],
  type: [
    { value: 'life', count: 2 },
    { value: 'poll', count: 1 },
  ],
  author: [
    { value: 'u1', count: 2, label: 'Nguyễn Văn An' },
    { value: UNKNOWN_AUTHOR, count: 1, label: null },
  ],
  place: [
    { value: UNNAMED_PLACE, count: 2 },
    { value: 'Ngõ 18', count: 1 },
  ],
};

test('seedListPath chỉ gửi bộ lọc đang chọn, kèm con trỏ', () => {
  assert.equal(seedListPath(DEFAULT_SEED_FILTER), '/api/admin/seed-posts');
  assert.equal(
    seedListPath(filter({ status: 'removed', search: ' mat dien ', place: UNNAMED_PLACE }), 'c1'),
    '/api/admin/seed-posts?status=removed&q=mat+dien&place=__unnamed&cursor=c1',
  );
  assert.equal(
    seedListPath(filter({ topic: 'mat-dien', type: 'poll', author: 'u1' })),
    '/api/admin/seed-posts?topic=mat-dien&type=poll&author=u1',
  );
});

test('seedStatusTabs lấy số server đếm; chưa có số thì không hiện số', () => {
  assert.deepEqual(
    seedStatusTabs(facets).map((t) => [t.value, t.count]),
    [
      ['all', 3],
      ['active', 2],
      ['removed', 1],
      ['expired', 0],
    ],
  );
  assert.equal(
    seedStatusTabs(null).every((t) => !('count' in t)),
    true,
  );
});

test('seedFilterOptions: nhãn + số, vị trí chưa đặt tên cuối, mẫu chạm trần thì bỏ số', () => {
  const options = seedFilterOptions(facets);
  assert.deepEqual(options.place, [
    { value: 'all', label: 'Mọi vị trí' },
    { value: 'Ngõ 18', label: 'Ngõ 18 (1)' },
    { value: UNNAMED_PLACE, label: 'Chưa đặt tên (2)' },
  ]);
  assert.deepEqual(options.author, [
    { value: 'all', label: 'Mọi người đăng' },
    { value: 'u1', label: 'Nguyễn Văn An (2)' },
    { value: UNKNOWN_AUTHOR, label: 'Không rõ (bài cũ) (1)' },
  ]);
  assert.equal(options.topic[1].label, 'Mất điện (3)');
  assert.deepEqual(
    options.type.map((o) => o.label),
    ['Mọi loại bài', 'Bài thường (2)', 'Khảo sát (1)'],
  );
  const capped = seedFilterOptions({ ...facets, topic: [{ value: 'mat-dien', count: null }] });
  assert.equal(capped.topic[1].label, 'Mất điện');
  assert.deepEqual(seedFilterOptions(null).place, [{ value: 'all', label: 'Mọi vị trí' }]);
});

test('appendSeedPage nối trang kế, bỏ bài trùng, giữ tổng + số của trang đầu', () => {
  const first = {
    items: [{ id: '1' }, { id: '2' }],
    nextCursor: 'a',
    total: 3,
    totalKind: 'exact',
    facets,
  };
  const next = {
    items: [{ id: '2' }, { id: '3' }],
    nextCursor: null,
    total: null,
    totalKind: null,
    facets: null,
  };
  const merged = appendSeedPage(first, next);
  assert.deepEqual(
    merged.items.map((i) => i.id),
    ['1', '2', '3'],
  );
  assert.equal(merged.nextCursor, null);
  assert.equal(merged.total, 3);
  assert.equal(merged.facets, facets);
});

test('seedTotalLabel', () => {
  assert.equal(seedTotalLabel(null), '');
  assert.equal(seedTotalLabel({ total: 12, totalKind: 'exact' }), '12 bài');
  assert.equal(seedTotalLabel({ total: 10000, totalKind: 'atLeast' }), 'hơn 10.000 bài');
});

test('effectiveSeedFilter đưa giá trị không còn bài về "Mọi …"; isSeedFilterNarrowed bỏ qua tab', () => {
  const options = seedFilterOptions(facets);
  const value = effectiveSeedFilter(filter({ topic: 'tieng-on', author: 'u1' }), options);
  assert.equal(value.topic, 'all');
  assert.equal(value.author, 'u1');
  assert.equal(isSeedFilterNarrowed(filter({ status: 'removed' })), false);
  assert.equal(isSeedFilterNarrowed(filter({ search: 'a' })), true);
  assert.equal(isSeedFilterNarrowed(filter({ type: 'poll' })), true);
});
