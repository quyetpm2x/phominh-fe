import assert from 'node:assert/strict';
import { test } from 'node:test';

import { mp4Layout, toFaststart } from './mp4-faststart.ts';

const u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const u64 = (n) => [...u32(Math.floor(n / 2 ** 32)), ...u32(n >>> 0)];
const ascii = (s) => [...s].map((c) => c.charCodeAt(0));
const box = (type, payload) => [...u32(8 + payload.length), ...ascii(type), ...payload];
const full = (payload) => [0, 0, 0, 0, ...payload]; // version + flags
const stco = (offsets) => box('stco', full([...u32(offsets.length), ...offsets.flatMap(u32)]));
const co64 = (offsets) => box('co64', full([...u32(offsets.length), ...offsets.flatMap(u64)]));
const moovWith = (table) => box('moov', box('trak', box('mdia', box('minf', box('stbl', table)))));

// ftyp | mdat(payload 'ABCDEFGH') | moov — offset trỏ vào 'C' và 'F' trong mdat.
function sample(tableOf) {
  const ftyp = box('ftyp', ascii('isom0000'));
  const mdatPayload = ascii('ABCDEFGH');
  const mdatStart = ftyp.length;
  const offsets = [mdatStart + 8 + 2, mdatStart + 8 + 5];
  const bytes = new Uint8Array([
    ...ftyp,
    ...box('mdat', mdatPayload),
    ...moovWith(tableOf(offsets)),
  ]);
  return { bytes, offsets };
}

function readOffsets(bytes, type) {
  const at = bytes.findIndex((_, i) => String.fromCharCode(...bytes.slice(i, i + 4)) === type);
  const dv = new DataView(bytes.buffer, bytes.byteOffset);
  const count = dv.getUint32(at + 8);
  return Array.from({ length: count }, (_, i) =>
    type === 'stco' ? dv.getUint32(at + 12 + i * 4) : Number(dv.getBigUint64(at + 12 + i * 8)),
  );
}

test('mp4Layout nhận biết faststart / moov cuối / không phải mp4', () => {
  const { bytes } = sample(stco);
  assert.equal(mp4Layout(bytes), 'moov-at-end');
  assert.equal(mp4Layout(toFaststart(bytes)), 'faststart');
  assert.equal(mp4Layout(new Uint8Array(ascii('hello world, not a video'))), 'not-mp4');
  assert.equal(mp4Layout(new Uint8Array(box('ftyp', ascii('isom')))), 'not-mp4');
});

for (const [name, table] of [
  ['stco', stco],
  ['co64', co64],
]) {
  test(`toFaststart dời moov lên trước mdat và offset ${name} vẫn trỏ đúng byte`, () => {
    const { bytes } = sample(table);
    const out = toFaststart(bytes);
    assert.equal(out.length, bytes.length);
    for (const offset of readOffsets(out, name)) {
      // Byte tại offset mới phải đúng chữ mà offset cũ trỏ tới.
      assert.ok(['C', 'F'].includes(String.fromCharCode(out[offset])));
    }
    assert.deepEqual(
      readOffsets(out, name).map((o) => String.fromCharCode(out[o])),
      ['C', 'F'],
    );
  });
}

test('file đã faststart trả nguyên, file hỏng thì ném lỗi', () => {
  const fast = toFaststart(sample(stco).bytes);
  assert.equal(toFaststart(fast), fast);
  assert.throws(
    () => toFaststart(new Uint8Array(ascii('garbage-garbage-garbage'))),
    /không phải video/,
  );
});
