// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { circleRing, circlesBounds, distanceKm } from './geo.ts';

test('distanceKm: 0,01 độ vĩ ≈ 1,11 km', () => {
  assert.ok(Math.abs(distanceKm({ lat: 21, lng: 105 }, { lat: 21.01, lng: 105 }) - 1.112) < 0.01);
});

test('circleRing: vòng khép kín, mọi điểm cách tâm đúng bán kính', () => {
  const circle = { lat: 21, lng: 105.85, radiusKm: 5 };
  const ring = circleRing(circle);
  assert.equal(ring.length, 65);
  assert.deepEqual(ring[0], ring[64]);
  for (const [lng, lat] of [ring[0], ring[16], ring[40]]) {
    assert.ok(Math.abs(distanceKm(circle, { lat, lng }) - 5) < 0.05);
  }
});

test('circlesBounds: ôm cả bán kính, dạng [[tây, nam], [đông, bắc]]', () => {
  const [[west, south], [east, north]] = circlesBounds([
    { lat: 21, lng: 105.8, radiusKm: 1 },
    { lat: 21.1, lng: 105.9, radiusKm: 2 },
  ]);
  assert.ok(Math.abs(distanceKm({ lat: 21, lng: 105.8 }, { lat: south, lng: 105.8 }) - 1) < 0.01);
  assert.ok(Math.abs(distanceKm({ lat: 21.1, lng: 105.9 }, { lat: north, lng: 105.9 }) - 2) < 0.01);
  assert.ok(west < 105.8 && east > 105.9);
  assert.equal(circlesBounds([]), null);
});
