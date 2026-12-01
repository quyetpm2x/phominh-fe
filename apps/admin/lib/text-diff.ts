// So sánh 2 văn bản theo từng dòng (LCS) cho màn F1: dòng giữ nguyên / thêm / bỏ. Văn bản pháp lý vài trăm dòng nên
// bảng LCS O(n·m) vẫn nhẹ; quá MAX_LINES thì không so (trả null) để không treo trình duyệt.

export type DiffLine = { type: 'same' | 'add' | 'del'; text: string };

const MAX_LINES = 3000;

export function diffLines(before: string, after: string): DiffLine[] | null {
  const a = before.split('\n');
  const b = after.split('\n');
  if (a.length > MAX_LINES || b.length > MAX_LINES) return null;
  // lcs[i][j] = độ dài LCS của a[i..] và b[j..]
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i]![j] =
        a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
    }
  }
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ type: 'same', text: a[i]! });
      i++;
      j++;
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) out.push({ type: 'del', text: a[i++]! });
    else out.push({ type: 'add', text: b[j++]! });
  }
  while (i < a.length) out.push({ type: 'del', text: a[i++]! });
  while (j < b.length) out.push({ type: 'add', text: b[j++]! });
  return out;
}

export function diffStats(lines: readonly DiffLine[]): { added: number; removed: number } {
  return {
    added: lines.filter((line) => line.type === 'add').length,
    removed: lines.filter((line) => line.type === 'del').length,
  };
}

export type DiffChunk =
  { kind: 'lines'; lines: DiffLine[] } | { kind: 'collapsed'; lines: DiffLine[] };

/** Gom các đoạn dài không đổi (> 2·context dòng) thành 1 khối thu gọn, giữ `context` dòng quanh mỗi chỗ đổi. */
export function collapseUnchanged(lines: readonly DiffLine[], context = 2): DiffChunk[] {
  const chunks: DiffChunk[] = [];
  let run: DiffLine[] = [];
  const flushRun = (atStart: boolean, atEnd: boolean) => {
    const keepHead = atStart ? 0 : context;
    const keepTail = atEnd ? 0 : context;
    if (run.length > keepHead + keepTail + 1) {
      pushLines(chunks, run.slice(0, keepHead));
      chunks.push({ kind: 'collapsed', lines: run.slice(keepHead, run.length - keepTail) });
      pushLines(chunks, run.slice(run.length - keepTail));
    } else pushLines(chunks, run);
    run = [];
  };
  lines.forEach((line, index) => {
    if (line.type === 'same') run.push(line);
    else {
      flushRun(chunks.length === 0 && run.length === index, false);
      pushLines(chunks, [line]);
    }
  });
  flushRun(chunks.length === 0, true);
  return chunks;
}

function pushLines(chunks: DiffChunk[], lines: DiffLine[]) {
  if (lines.length === 0) return;
  const last = chunks[chunks.length - 1];
  if (last?.kind === 'lines') last.lines.push(...lines);
  else chunks.push({ kind: 'lines', lines: [...lines] });
}
