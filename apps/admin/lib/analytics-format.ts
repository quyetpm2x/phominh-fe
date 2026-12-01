const pct = (value: number) => `${value.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`;

/** Số người + % so với bước đầu; dòng phụ là % chuyển sang bước sau. */
export function funnelItems(
  steps: readonly { label: string; count: number; percentOfFirst: number | null }[],
) {
  return steps.map((step, index) => {
    const next = steps[index + 1];
    const conversion =
      next && step.count > 0 ? Math.round((next.count / step.count) * 1000) / 10 : null;
    return {
      label: step.label,
      value: `${step.count.toLocaleString('vi-VN')}${step.percentOfFirst === null ? '' : ` · ${pct(step.percentOfFirst)}`}`,
      ratio: (step.percentOfFirst ?? 0) / 100,
      note: conversion === null ? undefined : `${pct(conversion)} đi tiếp sang bước sau`,
    };
  });
}

export function shareOf(part: number, total: number): number {
  return total > 0 ? part / total : 0;
}
