// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  areaOfCell,
  areaRings,
  densityBounds,
  densityFeatures,
  dotOpacity,
  dotRadius,
} from './user-density.ts';

const cell = (lat, lng, users = 3) => ({ lat, lng, users, active7d: 0 });

test('dotRadius: ô đông nhất to nhất, diện tích tỉ lệ số người', () => {
  assert.equal(dotRadius(100, 100), 28);
  assert.equal(dotRadius(25, 100), 17);
  assert.equal(dotRadius(0, 100), 6);
  assert.equal(dotRadius(5, 0), 6);
});

test('dotOpacity: 0,35 → 0,85 theo tỉ lệ với ô đông nhất', () => {
  assert.equal(dotOpacity(10, 10), 0.85);
  assert.equal(dotOpacity(5, 10), 0.6);
  assert.equal(dotOpacity(3, 0), 0.35);
});

test('areaOfCell: lấy khu gần nhất chứa tâm ô, ngoài mọi khu thì null', () => {
  const areas = [
    { name: 'Xa', lat: 21.03, lng: 105.85, radiusKm: 5 },
    { name: 'Gần', lat: 21.001, lng: 105.85, radiusKm: 2 },
  ];
  assert.equal(areaOfCell(cell(21, 105.85), areas)?.name, 'Gần');
  assert.equal(areaOfCell(cell(10.8, 106.7), areas), null);
});

test('densityBounds: ôm mọi ô, dạng [[tây, nam], [đông, bắc]]; không có ô thì null', () => {
  assert.deepEqual(densityBounds([cell(21, 105.8), cell(21.05, 105.9)]), [
    [105.8, 21],
    [105.9, 21.05],
  ]);
  assert.equal(densityBounds([]), null);
});

test('densityFeatures: điểm [kinh, vĩ], ô đông nhất to + đậm nhất, gắn tên khu', () => {
  const areas = [{ name: 'Hai Bà Trưng', lat: 21, lng: 105.85, radiusKm: 2 }];
  const { features } = densityFeatures([cell(21, 105.85, 10), cell(10.8, 106.7, 3)], areas);
  assert.deepEqual(features[0].geometry.coordinates, [105.85, 21]);
  assert.equal(features[0].properties.radius, 28);
  assert.equal(features[0].properties.opacity, 0.85);
  assert.equal(features[0].properties.area, 'Hai Bà Trưng');
  assert.equal(features[1].properties.area, null);
});

test('areaRings: mỗi khu 1 đa giác khép kín mang tên khu', () => {
  const { features } = areaRings([{ name: 'A', lat: 21, lng: 105.85, radiusKm: 5 }]);
  assert.equal(features[0].properties.name, 'A');
  assert.equal(features[0].geometry.coordinates[0].length, 65);
});
