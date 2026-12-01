import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  abnormalTone,
  deliveryTone,
  gpsTone,
  latencyTone,
  serverErrorTone,
  coldStartTone,
  crashFreeTone,
  formatMs,
  formatNumber,
  formatRate,
} from './app-health-format.ts';

test('formatRate / formatNumber / formatMs: trống → "—"', () => {
  assert.equal(formatRate(null), '—');
  assert.equal(formatRate(0.3312), '33,1%');
  assert.equal(formatNumber(null), '—');
  assert.equal(formatNumber(9.5), '9,5');
  assert.equal(formatMs(null), '—');
  assert.equal(formatMs(850), '850 ms');
  assert.equal(formatMs(1234), '1,2 giây');
});

test('mức đánh giá theo ngưỡng', () => {
  assert.equal(crashFreeTone(0.999), 'ok');
  assert.equal(crashFreeTone(0.985), 'warn');
  assert.equal(crashFreeTone(0.9), 'bad');
  assert.equal(crashFreeTone(null), 'neutral');
  assert.equal(abnormalTone(0.331), 'bad');
  assert.equal(abnormalTone(0.1), 'warn');
  assert.equal(coldStartTone(1500), 'ok');
  assert.equal(coldStartTone(3500), 'bad');
});

test('ngưỡng màu cho thông báo, lỗi server, tốc độ API, GPS', () => {
  assert.equal(deliveryTone(0.97), 'ok');
  assert.equal(deliveryTone(0.85), 'warn');
  assert.equal(deliveryTone(0.5), 'bad');
  assert.equal(serverErrorTone(0.005), 'ok');
  assert.equal(serverErrorTone(0.2), 'bad');
  assert.equal(latencyTone('< 300 ms'), 'ok');
  assert.equal(latencyTone('< 3 giây'), 'warn');
  assert.equal(latencyTone('≥ 3 giây'), 'bad');
  assert.equal(latencyTone(null), 'neutral');
  assert.equal(gpsTone(0.3), 'bad');
  assert.equal(gpsTone(null), 'neutral');
});
