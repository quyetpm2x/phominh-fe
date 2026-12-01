import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatLatLng, mapsUrl, parseLatLng, sameLatLng } from './seed-location.ts';

test('parseLatLng nhận các kiểu dán phổ biến', () => {
  assert.deepEqual(parseLatLng('21.0285, 105.8542'), { lat: 21.0285, lng: 105.8542 });
  assert.deepEqual(parseLatLng(' 21.0285 105.8542 '), { lat: 21.0285, lng: 105.8542 });
  assert.deepEqual(parseLatLng('(21.0285,105.8542)'), { lat: 21.0285, lng: 105.8542 });
  assert.deepEqual(parseLatLng('-33.8, 151'), { lat: -33.8, lng: 151 });
});

test('parseLatLng từ chối sai dạng và ngoài phạm vi', () => {
  assert.equal(parseLatLng(''), null);
  assert.equal(parseLatLng('21.0285'), null);
  assert.equal(parseLatLng('Hà Nội'), null);
  assert.equal(parseLatLng('91, 105'), null);
  assert.equal(parseLatLng('21, 181'), null);
  assert.equal(parseLatLng('21,0285, 105,8542'), null);
});

test('formatLatLng / mapsUrl / sameLatLng', () => {
  assert.equal(formatLatLng({ lat: 21.02851234567, lng: 105.8 }), '21.028512, 105.8');
  assert.equal(mapsUrl({ lat: 21, lng: 105.5 }), 'https://www.google.com/maps?q=21,105.5');
  assert.equal(sameLatLng({ lat: 21, lng: 105 }, { lat: 21.0000001, lng: 105 }), true);
  assert.equal(sameLatLng({ lat: 21, lng: 105 }, { lat: 21.001, lng: 105 }), false);
});
