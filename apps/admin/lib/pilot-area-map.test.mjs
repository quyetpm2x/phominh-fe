// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { areaFeatures, draftFeatures } from './pilot-area-map.ts';

const area = (id, isActive = true) => ({
  id,
  name: `Khu ${id}`,
  lat: 21,
  lng: 105.85,
  radiusKm: 2,
  isActive,
  userCount: 18,
  postCount: 76,
});

test('areaFeatures: mỗi khu 1 đa giác mang trạng thái, khu đang chọn được đánh dấu', () => {
  const { features } = areaFeatures([area('a'), area('b', false)], 'b');
  assert.equal(features.length, 2);
  assert.deepEqual(features[1].properties, {
    id: 'b',
    name: 'Khu b',
    active: false,
    focused: true,
    users: 18,
    posts: 76,
  });
  assert.equal(features[0].properties.focused, false);
});

test('areaFeatures: khu đang sửa bị bỏ ra (vòng xem trước thay chỗ)', () => {
  const { features } = areaFeatures([area('a'), area('b')], null, 'a');
  assert.deepEqual(
    features.map((f) => f.properties.id),
    ['b'],
  );
});

test('draftFeatures: có tâm → vòng + chấm tâm; chưa có → rỗng', () => {
  const { features } = draftFeatures({ lat: 21, lng: 105.85, radiusKm: 1 });
  assert.deepEqual(
    features.map((f) => f.properties.kind),
    ['ring', 'center'],
  );
  assert.deepEqual(features[1].geometry.coordinates, [105.85, 21]);
  assert.equal(draftFeatures(null).features.length, 0);
});
