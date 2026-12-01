'use client';

import { cn } from '@pho-minh/ui';
import * as React from 'react';

import { collapseUnchanged, diffLines, diffStats, type DiffLine } from '@/lib/text-diff';

// So sánh 2 phiên bản theo dòng: dòng thêm nền xanh "+", dòng bỏ nền đỏ "−" gạch ngang, đoạn dài không đổi thu gọn (bấm để
// mở). Đầu khối tóm tắt số dòng thêm / bỏ để biết ngay mức độ thay đổi.
export function LegalDiffView({
  before,
  after,
  beforeLabel,
  afterLabel,
}: {
  before: string;
  after: string;
  beforeLabel: string;
  afterLabel: string;
}) {
  const lines = React.useMemo(() => diffLines(before, after), [before, after]);
  if (!lines) {
    return <p className="text-sm text-stone-600">Văn bản quá dài để so sánh từng dòng.</p>;
  }
  const { added, removed } = diffStats(lines);
  return (
    <div>
      <p className="mb-3 text-sm text-stone-700">
        So <span className="font-semibold">{afterLabel}</span> với{' '}
        <span className="font-semibold">{beforeLabel}</span>:{' '}
        {added || removed ? (
          <>
            <span className="text-admin-green font-semibold tabular-nums">+{added} dòng</span>,{' '}
            <span className="text-admin-red-text font-semibold tabular-nums">−{removed} dòng</span>
          </>
        ) : (
          'không có thay đổi.'
        )}
      </p>
      <div className="max-h-[32rem] overflow-auto rounded-lg border border-stone-200 bg-white text-sm leading-relaxed">
        {collapseUnchanged(lines).map((chunk, index) =>
          chunk.kind === 'lines' ? (
            chunk.lines.map((line, i) => <Line key={`${index}-${i}`} line={line} />)
          ) : (
            <Collapsed key={index} lines={chunk.lines} />
          ),
        )}
      </div>
    </div>
  );
}

const MARK = { same: ' ', add: '+', del: '−' } as const;

function Line({ line }: { line: DiffLine }) {
  return (
    <div
      className={cn(
        'grid grid-cols-[1.75rem_minmax(0,1fr)] px-2 py-0.5',
        line.type === 'add' && 'bg-admin-green-soft text-admin-green',
        line.type === 'del' && 'bg-admin-red-soft text-admin-red-text line-through',
        line.type === 'same' && 'text-stone-700',
      )}
    >
      <span aria-hidden="true" className="select-none text-center font-semibold">
        {MARK[line.type]}
      </span>
      <span className="whitespace-pre-wrap break-words">
        <span className="sr-only">
          {line.type === 'add' ? 'Thêm: ' : line.type === 'del' ? 'Bỏ: ' : ''}
        </span>
        {line.text || ' '}
      </span>
    </div>
  );
}

function Collapsed({ lines }: { lines: DiffLine[] }) {
  const [open, setOpen] = React.useState(false);
  if (open) return lines.map((line, i) => <Line key={i} line={line} />);
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="bg-stone-25 block w-full border-y border-stone-100 px-3 py-1.5 text-left text-xs font-semibold text-stone-600 hover:bg-stone-50 hover:text-stone-900"
    >
      … {lines.length} dòng không đổi — bấm để xem
    </button>
  );
}
