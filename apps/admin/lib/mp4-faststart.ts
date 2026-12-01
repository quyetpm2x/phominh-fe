// MP4/MOV "faststart" ngay trên trình duyệt (E1): mục lục `moov` phải nằm TRƯỚC dữ liệu `mdat` để video phát khi mới tải
// vài trăm KB. Video quay từ điện thoại / xuất từ phần mềm thường để moov ở cuối → dời moov lên trước mdat đầu tiên và
// cộng thêm cỡ moov vào mọi offset chunk (stco / co64) — đúng cách qt-faststart làm, không nén lại, không giảm chất lượng.
// Không import runtime file lib khác để node --test nạp trực tiếp được.

export type Mp4Layout = 'faststart' | 'moov-at-end' | 'not-mp4';

interface Box {
  type: string;
  start: number;
  size: number;
  header: number;
}

const view = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const typeAt = (bytes: Uint8Array, at: number) =>
  String.fromCharCode(...bytes.subarray(at, at + 4));

/** Các hộp liền nhau trong [from, to). Kích thước hỏng → null. */
function boxes(bytes: Uint8Array, from: number, to: number): Box[] | null {
  const dv = view(bytes);
  const out: Box[] = [];
  let at = from;
  while (at + 8 <= to) {
    let size = dv.getUint32(at);
    let header = 8;
    if (size === 1) {
      if (at + 16 > to) return null;
      size = Number(dv.getBigUint64(at + 8));
      header = 16;
    } else if (size === 0) {
      size = to - at;
    }
    if (size < header || at + size > to) return null;
    out.push({ type: typeAt(bytes, at + 4), start: at, size, header });
    at += size;
  }
  return at === to ? out : null;
}

export function mp4Layout(bytes: Uint8Array): Mp4Layout {
  const top = boxes(bytes, 0, bytes.length);
  if (!top || top[0]?.type !== 'ftyp') return 'not-mp4';
  const moov = top.findIndex((b) => b.type === 'moov');
  const mdat = top.findIndex((b) => b.type === 'mdat');
  if (moov < 0 || mdat < 0) return 'not-mp4';
  return moov < mdat ? 'faststart' : 'moov-at-end';
}

/** Hộp chứa con cần đi xuống để tới bảng offset chunk. */
const CONTAINERS = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl']);

/** Cộng `delta` vào mọi offset trong stco / co64 của cây moov (sửa tại chỗ trên bản sao). */
function shiftChunkOffsets(moov: Uint8Array, delta: number): void {
  const dv = view(moov);
  const walk = (from: number, to: number) => {
    const list = boxes(moov, from, to);
    if (!list) throw new Error('Cấu trúc video không hợp lệ');
    for (const box of list) {
      const body = box.start + box.header;
      if (CONTAINERS.has(box.type)) walk(body, box.start + box.size);
      if (box.type !== 'stco' && box.type !== 'co64') continue;
      const count = dv.getUint32(body + 4);
      for (let i = 0; i < count; i++) {
        if (box.type === 'stco') {
          const at = body + 8 + i * 4;
          const next = dv.getUint32(at) + delta;
          if (next > 0xffffffff)
            throw new Error('Video quá lớn để tối ưu, bạn xuất lại bản nhỏ hơn nhé.');
          dv.setUint32(at, next);
        } else {
          const at = body + 8 + i * 8;
          dv.setBigUint64(at, dv.getBigUint64(at) + BigInt(delta));
        }
      }
    }
  };
  const top = boxes(moov, 0, moov.length);
  if (!top || top[0]?.type !== 'moov') throw new Error('Cấu trúc video không hợp lệ');
  walk(top[0].start + top[0].header, top[0].size);
}

/** Trả bản faststart (file đã faststart thì trả nguyên). File không phải MP4/MOV hợp lệ → ném lỗi. */
export function toFaststart(bytes: Uint8Array): Uint8Array {
  const layout = mp4Layout(bytes);
  if (layout === 'not-mp4') throw new Error('Tệp không phải video MP4/MOV hợp lệ');
  if (layout === 'faststart') return bytes;
  const top = boxes(bytes, 0, bytes.length) as Box[];
  const moovBox = top.find((b) => b.type === 'moov') as Box;
  const moov = bytes.slice(moovBox.start, moovBox.start + moovBox.size);
  shiftChunkOffsets(moov, moovBox.size);
  const out = new Uint8Array(bytes.length);
  let at = 0;
  let placed = false;
  const put = (chunk: Uint8Array) => {
    out.set(chunk, at);
    at += chunk.length;
  };
  for (const box of top) {
    if (box.type === 'moov') continue;
    // moov chèn ngay trước mdat ĐẦU TIÊN — mọi dữ liệu chunk nằm sau nó dời đúng bằng cỡ moov.
    if (box.type === 'mdat' && !placed) {
      put(moov);
      placed = true;
    }
    put(bytes.subarray(box.start, box.start + box.size));
  }
  return out;
}
