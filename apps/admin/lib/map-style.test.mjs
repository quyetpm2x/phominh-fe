// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { mapStyleUrl } from './map-style.ts';

test('có khoá Goong: bản đồ vector Goong, khoá được mã hoá URL', () => {
  assert.equal(
    mapStyleUrl('  a b&c '),
    'https://tiles.goong.io/assets/goong_map_web.json?api_key=a%20b%26c',
  );
});

test('chưa có khoá: OpenFreeMap', () => {
  assert.equal(mapStyleUrl(undefined), 'https://tiles.openfreemap.org/styles/liberty');
  assert.equal(mapStyleUrl('  '), 'https://tiles.openfreemap.org/styles/liberty');
});
