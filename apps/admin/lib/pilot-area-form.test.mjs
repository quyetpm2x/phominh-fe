// Chạy: pnpm test (node --test).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  changedFields,
  coordinateText,
  draftCircle,
  draftFromArea,
  parseResidents,
  isLocationChange,
  parseAreaDraft,
  parseDecimal,
  splitCoordinatePair,
} from './pilot-area-form.ts';

const AREA = { name: 'Bến Nghé', lat: 10.7769, lng: 106.7009, radiusKm: 2.5, estimatedResidents: null };

test('parseDecimal nhận dấu chấm và dấu phẩy, từ chối chữ / trống', () => {
  assert.equal(parseDecimal('10.7769'), 10.7769);
  assert.equal(parseDecimal(' 2,5 '), 2.5);
  assert.equal(parseDecimal('-33.86'), -33.86);
  for (const text of ['', '  ', 'abc', '1.2.3', '1e3', '.5'])
    assert.equal(parseDecimal(text), null, text);
});

test('tách cặp toạ độ dán từ bản đồ', () => {
  assert.deepEqual(splitCoordinatePair('10.7769, 106.7009'), ['10.7769', '106.7009']);
  assert.deepEqual(splitCoordinatePair('-1.5 36.8'), ['-1.5', '36.8']);
  assert.equal(splitCoordinatePair('10.7769'), null);
  assert.equal(splitCoordinatePair('10,7769'), null);
});

test('draft hợp lệ → giá trị đã chuẩn hoá', () => {
  const parsed = parseAreaDraft({
    name: '  Bến Nghé ',
    lat: '10.7769',
    lng: '106.7009',
    radiusKm: '2,5',
    estimatedResidents: '',
  });
  assert.deepEqual(parsed, { value: AREA, errors: null });
});

test('draft sai: báo lỗi từng ô', () => {
  const parsed = parseAreaDraft({ name: 'A', lat: '91', lng: 'x', radiusKm: '0.4', estimatedResidents: '' });
  assert.equal(parsed.value, null);
  assert.deepEqual(Object.keys(parsed.errors).sort(), ['lat', 'lng', 'name', 'radiusKm']);
  assert.match(parsed.errors.lat, /-90 đến 90/);
  assert.match(parsed.errors.radiusKm, /0,5 đến 20/);
});

test('bán kính đúng biên 0,5 và 20 vẫn hợp lệ', () => {
  for (const radiusKm of ['0.5', '20']) {
    assert.equal(parseAreaDraft({ ...draftFromArea(AREA), radiusKm }).errors, null, radiusKm);
  }
});

test('draftFromArea → parse lại ra đúng bản gốc, không có thay đổi', () => {
  const parsed = parseAreaDraft(draftFromArea(AREA));
  assert.deepEqual(changedFields(AREA, parsed.value), {});
});

test('changedFields + isLocationChange', () => {
  const nameOnly = changedFields(AREA, { ...AREA, name: 'Phường Bến Nghé' });
  assert.deepEqual(nameOnly, { name: 'Phường Bến Nghé' });
  assert.equal(isLocationChange(nameOnly), false);
  const moved = changedFields(AREA, { ...AREA, radiusKm: 3 });
  assert.deepEqual(moved, { radiusKm: 3 });
  assert.equal(isLocationChange(moved), true);
});

test('draftCircle: tâm hợp lệ mới vẽ; bán kính kẹp vào 0,5–20 km', () => {
  const draft = { name: '', lat: '21.01', lng: '105,85', radiusKm: '2' };
  assert.deepEqual(draftCircle(draft), { lat: 21.01, lng: 105.85, radiusKm: 2 });
  assert.equal(draftCircle({ ...draft, lat: '' }), null);
  assert.equal(draftCircle({ ...draft, lng: '200' }), null);
  assert.equal(draftCircle({ ...draft, radiusKm: '50' }).radiusKm, 20);
  assert.equal(draftCircle({ ...draft, radiusKm: '0,' }).radiusKm, 0.5);
});

test('coordinateText: làm tròn 6 chữ số, dấu chấm', () => {
  assert.equal(coordinateText(21.0123456789), '21.012346');
  assert.equal(coordinateText(105.8), '105.8');
});

test('số dân ước tính: trống → null, nhận "25.000", sai / ngoài khoảng báo lỗi; đổi số là 1 thay đổi', () => {
  const base = draftFromArea(AREA);
  assert.equal(base.estimatedResidents, '');
  assert.equal(parseAreaDraft({ ...base, estimatedResidents: '25.000' }).value.estimatedResidents, 25000);
  for (const bad of ['abc', '0', '20000000', '1,5x'])
    assert.ok(parseAreaDraft({ ...base, estimatedResidents: bad }).errors.estimatedResidents, bad);
  assert.equal(draftFromArea({ ...AREA, estimatedResidents: 25000 }).estimatedResidents, '25.000');
  assert.deepEqual(changedFields(AREA, { ...AREA, estimatedResidents: 300 }), { estimatedResidents: 300 });
  assert.equal(parseResidents(''), null);
});
