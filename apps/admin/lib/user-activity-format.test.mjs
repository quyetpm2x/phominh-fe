// Chạy: pnpm test (node --test, không cần thêm thư viện test cho web).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  cellNumber,
  delta,
  durationLabel,
  heatLegend,
  heatLevel,
  percentOf,
} from './user-activity-format.ts';

test('so với kỳ trước: tăng / giảm / không đổi / kỳ trước 0', () => {
  assert.deepEqual(delta(13, 5), { text: '+160%', tone: 'up' });
  assert.deepEqual(delta(3, 4), { text: '−25%', tone: 'down' });
  assert.deepEqual(delta(5, 5), { text: 'Không đổi', tone: 'flat' });
  assert.deepEqual(delta(5, 0), { text: 'Kỳ trước chưa có', tone: 'none' });
  assert.deepEqual(delta(0, 0), { text: '—', tone: 'none' });
});

test('thời lượng: dưới 1 giờ ghi phút, từ 1 giờ ghi giờ', () => {
  assert.equal(durationLabel(5.7), '5,7 phút');
  assert.equal(durationLabel(1792.8), '29,9 giờ');
});

test('tỉ lệ phần trăm, tổng 0 thì —', () => {
  assert.equal(percentOf(6, 13), '46%');
  assert.equal(percentOf(0, 0), '—');
});

test('mức đậm bản đồ nhiệt: trống = 0, ô có số ít nhất 1, ô cao nhất 4', () => {
  assert.equal(heatLevel(0, 10), 0);
  assert.equal(heatLevel(1, 100), 1);
  assert.equal(heatLevel(10, 10), 4);
  assert.equal(heatLevel(6, 10), 3);
});

test('heatLegend: khoảng số khớp heatLevel, bỏ mức rỗng', () => {
  assert.deepEqual(
    heatLegend(13).map((i) => i.label),
    ['0', '1–3', '4–6', '7–9', '10–13'],
  );
  assert.deepEqual(heatLegend(2).map((i) => i.label), ['0', '1', '2']);
  assert.deepEqual(heatLegend(0).map((i) => i.label), ['0']);
  for (const count of [1, 3, 4, 6, 7, 9, 10, 13]) {
    const level = heatLevel(count, 13);
    const [lo, hi = lo] = heatLegend(13).find((i) => i.level === level).label.split('–').map(Number);
    assert.ok(count >= lo && count <= hi, String(count));
  }
});

test('cellNumber: số gọn vừa ô (làm tròn xuống để không phóng đại)', () => {
  assert.equal(cellNumber(950), '950');
  assert.equal(cellNumber(1290), '1,2N');
  assert.equal(cellNumber(12_345), '12N');
  assert.equal(cellNumber(123_456), '123N');
  assert.equal(cellNumber(1_250_000), '1,2Tr');
  assert.deepEqual(
    heatLegend(40_000).map((i) => i.label),
    ['0', '1–10N', '10N–20N', '20N–30N', '30N–40N'],
  );
});
