import type * as React from 'react';

export function LookupLayout(props: {
  header: React.ReactNode;
  form: React.ReactNode;
  result: React.ReactNode;
}) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[24rem_minmax(0,1fr)] xl:grid-cols-[26rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-4 lg:sticky lg:top-4">
        {props.header}
        {props.form}
      </div>
      <div className="min-w-0">{props.result}</div>
    </div>
  );
}

export function LookupEmpty({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-48 place-items-center rounded-xl border border-dashed border-stone-300 bg-white/50 p-8 text-center text-sm text-stone-600">
      {children}
    </div>
  );
}
