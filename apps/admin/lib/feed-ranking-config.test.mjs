/* eslint-env node, es2022 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { draftToConfig, fieldError, readField, toDraft } from './feed-ranking-config.ts';
import { FEED_RANKING_FIELDS } from './feed-ranking-groups.ts';

const config = {
  seen: { penalty: 0.85, halfLifeHours: 12, repeatDecay: 0.85, floor: 0.1, resurfaceAt: 5 },
  engagement: { logScale: 3 },
  jitter: 0.15,
  diversity: { maxSameAuthorRun: 2, maxSameTopicRun: 3 },
  hot: { weight: 0.5, windowHours: 6, commentWeight: 2 },
  author: {
    trusting: 1.3,
    acquaintance: 1.4,
    frequent: 1.2,
    frequentMin: 3,
    cap: 1.5,
    hiddenPenalty: 0.5,
    lookbackDays: 30,
  },
  emergency: { multiplier: 2, windowHours: 6 },
  topic: { weight: 0.3, lookbackDays: 30 },
  exploration: { every: 8, maxAgeHours: 3, maxInteractions: 3 },
};

test('mọi trường của cấu hình mặc định đều có ô nhập, không thừa ô', () => {
  const paths = Object.entries(config).flatMap(([group, value]) =>
    typeof value === 'number' ? [group] : Object.keys(value).map((key) => `${group}.${key}`),
  );
  assert.deepEqual(FEED_RANKING_FIELDS.map((field) => field.path).sort(), paths.sort());
});

test('đọc giá trị theo đường dẫn, cả hệ số đứng riêng', () => {
  assert.equal(readField(config, 'seen.penalty'), 0.85);
  assert.equal(readField(config, 'jitter'), 0.15);
  assert.equal(readField(config, 'khong.co'), undefined);
});

test('bản nháp → object gửi lên giữ nguyên cấu trúc', () => {
  assert.deepEqual(
    draftToConfig(toDraft(config, FEED_RANKING_FIELDS), FEED_RANKING_FIELDS),
    config,
  );
});

test('báo lỗi ô không phải số, sai số nguyên, ngoài khoảng', () => {
  const field = { path: 'x', label: 'x', hint: '', min: 1, max: 10, integer: true };
  assert.equal(fieldError(field, '5'), null);
  assert.equal(fieldError(field, ''), 'Phải là số');
  assert.equal(fieldError(field, 'abc'), 'Phải là số');
  assert.equal(fieldError(field, '2.5'), 'Phải là số nguyên');
  assert.equal(fieldError(field, '11'), 'Từ 1 đến 10');
});
