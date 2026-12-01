import type * as React from 'react';

import { CHAPTERS } from './chapter';

// -top-5 bù py-5 của <main>: mốc dính tính từ mép trong lớp đệm nên top-0 sẽ hở 1 dải 20px.
export function GrowthToolbar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky -top-5 z-20 -mx-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-stone-200/80 bg-[#fff6f2]/85 px-4 py-2.5 backdrop-blur md:-mx-6 md:px-6">
      <div className="flex flex-wrap items-center gap-2.5">{children}</div>
      <nav aria-label="Các chương" className="flex flex-wrap gap-1">
        {CHAPTERS.map((c, i) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            className="rounded-full px-2.5 py-1 text-xs text-stone-700 hover:bg-white hover:text-stone-900"
          >
            <span className="text-primary mr-1 font-mono text-[10px]">0{i + 1}</span>
            {c.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
